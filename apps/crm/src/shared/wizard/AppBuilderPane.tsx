import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ApplicationBuilder, LINKED_QUESTIONS, RECOMMENDED_SECTIONS, type BuilderQuestion, type BuilderSection } from '@/components/organisms/ApplicationBuilder';
import { AddSectionModal, TemplateDialog, type TemplateItem } from '@/components/organisms/TemplateDialog';
import { QTYPES, type QuestionCardProps } from '@/components/molecules/QuestionCard';
import { QuestionPreview, type PreviewQuestion } from '@/components/organisms/StudentPreview';
import { useUniversities } from './useUniversities';
import type { DropdownItem } from '@/components/molecules/DropdownMenu';
import { deletedToast, removedToast, toast } from '@crm/shared/toast/toast';
import {
  appApi, CHOICE, coreStore, curSec, defAns, kidsOf, mkQ, setPane, START_LABEL, storeOf, uid, useCore, usePane, useWiz, withUndo, wizStore,
  type AnySlice, type BuilderSlice, type Ctx,
} from './wizardStore';
import type { WizardUi } from './useWizardUi';

/** The 13 types with their icon (`QTYPES.map(([label, icon]) => ({label, icon}))`). */
const TYPE_ITEMS: DropdownItem[] = QTYPES.map(([label, icon]) => ({ label, icon: `v:${icon}` }));
const TYPE_NAMES = QTYPES.map((x) => x[0]);

const INTL_UNIS = ['University of Oxford', 'University of Cambridge', 'Harvard University', 'Stanford University', 'Massachusetts Institute of Technology (MIT)', 'ETH Zurich', 'Technical University of Munich', 'University of Toronto', 'University of Melbourne', 'National University of Singapore', 'Sorbonne University', 'University of Tokyo'];

/** The prototype's `confirmDel`: the change runs at once; the big toast "<Name> deleted" carries Undo. */
export function confirmDel(ctx: Ctx, label: string, fn: (s: AnySlice) => void) {
  const undo = withUndo(ctx, fn);
  deletedToast(label.replace(/^"(.*)"$/, '$1'), undo);
}

/** Scroll the new card into view and focus its first field (`focusNew`). */
export function reveal(sel: string, input = 'input, textarea') {
  setTimeout(() => {
    const el = document.querySelector<HTMLElement>(sel);
    if (!el) return;
    el.scrollIntoView({ block: 'center', behavior: 'smooth' });
    el.querySelector<HTMLElement>(input)?.focus({ preventScroll: true });
  }, 90);
}

interface AddSecDraft { name: string; when: 'start' | 'stage'; stage: string; errors: { name?: string; stage?: string } }
interface TplDraft { src: string; name: string; items: TemplateItem[] }

/** Application step of the program wizard (`ctx="wiz"`) and of the core application (`ctx="core"`): every handler of `appBody` / `H.*` for sections and questions. */
export function AppBuilderPane({ ctx, ui }: { ctx: Ctx; ui: WizardUi }) {
  const go = useNavigate();
  const wiz = useWiz();
  const core = useCore();
  const st: BuilderSlice = ctx === 'wiz' ? wiz : core;
  const stages = wiz.stages;
  const panel = usePane('app');
  const [addSec, setAddSec] = useState<AddSecDraft | null>(null);
  const [tpl, setTpl] = useState<TplDraft | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const unis = useUniversities();

  /* the fixed University question is a Dropdown of the Local Universities */
  const isUni = (q: BuilderQuestion) => !!q.fixed && q.sysName === 'University';
  const asUni = (q: BuilderQuestion): BuilderQuestion => (isUni(q) ? { ...q, type: 'Dropdown', answers: unis, universities: unis.length } : q);
  const sections: BuilderSection[] = st.sections.map((s) => ({ ...s, questions: s.questions.map(asUni), stage: ctx === 'wiz' ? stages.find((x) => x.id === s.stage)?.name : undefined }));
  const cur = st.sections[st.secIdx];
  const qMenu = (onPick: (label: string, i: number) => void, items: DropdownItem[] = TYPE_ITEMS, current?: string) => ui.openMenu(items, onPick, { current, fit: true });

  /* ---- sections */
  const onAddSection = () => {
    if (ctx === 'core') { appApi.addPlain('core'); toast('Section added'); return; }
    setAddSec({ name: '', when: 'start', stage: '', errors: {} });
  };
  const submitAddSec = () => {
    if (!addSec) return;
    const name = addSec.name.trim();
    const errors: AddSecDraft['errors'] = {};
    if (!name) errors.name = 'Section name is required';
    if (addSec.when === 'stage' && !addSec.stage) errors.stage = 'Select a stage';
    if (Object.keys(errors).length) { setAddSec({ ...addSec, errors }); return; }
    appApi.add('wiz', name, addSec.when === 'stage' ? addSec.stage : null);
    setAddSec(null);
    toast('Section added');
  };
  const onSectionWhen = () => {
    if (!stages.length) { toast('Add a stage in the Stages step first'); return; }
    const curStage = stages.find((x) => x.id === cur?.stage)?.name;
    ui.openMenu([START_LABEL, ...stages.map((x) => x.name)], (v, i) => { appApi.setStage(i ? stages[i - 1].id : null); toast(i ? `Appears at ${v}` : START_LABEL); }, { current: curStage ?? START_LABEL });
  };
  const onDeleteSection = (i: number) => confirmDel(ctx, `"${st.sections[i].name}"`, (w) => { w.sections.splice(i, 1); w.secIdx = Math.max(0, Math.min(w.secIdx, w.sections.length - 1)); });

  /* ---- questions */
  const addCustom = (type: string) => {
    const nq = mkQ({ title: '', type, answers: defAns(type) });
    if (!appApi.addQuestion(ctx, nq)) { toast('Add a section first'); return; }
    toast('Question added');
    reveal(`[data-qk="${nq.id}"]`);
  };
  const addFixed = (name: string, type: string) => {
    const nq = mkQ({ fixed: true, sysName: name, title: name, type, answers: CHOICE.includes(type) ? ['', ''] : [] });
    if (!appApi.addQuestion(ctx, nq)) { toast('Add a section first'); return; }
    toast(`${name} added`);
    reveal(`[data-qk="${nq.id}"]`);
  };
  const changeType = (q: BuilderQuestion) => qMenu((v) => {
    const apply = () => appApi.q(ctx, q.id, (x) => { x.type = v; if (CHOICE.includes(v) && !(x.answers ?? []).length) x.answers = defAns(v); });
    const kids = kidsOf(curSec(storeOf(ctx).get()), q.id);
    if (!kids.length || CHOICE.includes(v)) { apply(); return; }
    ui.openModal('Change type and remove conditions?', `${v} has no answers to choose from, so its ${kids.length} follow-up question${kids.length > 1 ? 's' : ''} can't depend on it.`, [
      { label: 'Cancel' },
      { label: 'Keep as regular questions', fn: () => { storeOf(ctx).update((w) => { kidsOf(curSec(w), q.id).forEach((k) => { delete k.parent; delete k.when; }); }); apply(); } },
      { label: 'Delete follow-ups', variant: 'danger', fn: () => { storeOf(ctx).update((w) => { const s = curSec(w); s.questions = s.questions.filter((x) => x.parent !== q.id); }); apply(); } },
    ]);
  }, TYPE_ITEMS, q.type);
  const deleteAnswer = (q: BuilderQuestion, j: number) => {
    const kids = kidsOf(curSec(storeOf(ctx).get()), q.id).filter((k) => k.when === j);
    const doIt = (keep?: boolean) => storeOf(ctx).update((w) => {
      const s = curSec(w), qq = s.questions.find((x) => x.id === q.id)!;
      const ks = kidsOf(s, q.id).filter((k) => k.when === j);
      if (ks.length) { if (keep) ks.forEach((k) => { delete k.parent; delete k.when; }); else s.questions = s.questions.filter((x) => !ks.includes(x)); }
      qq.answers!.splice(j, 1);
      kidsOf(s, q.id).forEach((k) => { if ((k.when ?? 0) > j) k.when = (k.when ?? 0) - 1; });
    });
    if (!kids.length) { doIt(); return; }
    ui.openModal('This answer has follow-up questions', `"${q.answers?.[j] || `Answer ${j + 1}`}" shows ${kids.length} follow-up question${kids.length > 1 ? 's' : ''}. What should happen to ${kids.length > 1 ? 'them' : 'it'}?`, [
      { label: 'Cancel' },
      { label: 'Keep as regular questions', fn: () => doIt(true) },
      { label: 'Delete follow-ups', variant: 'danger', fn: () => doIt(false) },
    ]);
  };
  const addFollowUp = (q: BuilderQuestion, j: number) => {
    const place = (nq: BuilderQuestion) => { appApi.addFollowUp(ctx, q.id, j, nq); toast('Follow-up added'); reveal(`[data-qk="${nq.id}"]`); };
    ui.openMenu(['Custom question', 'Fixed question'], (_v, i) => setTimeout(() => {
      if (i === 0) ui.openMenu(TYPE_NAMES, (tv) => place(mkQ({ title: '', type: tv, answers: defAns(tv) })));
      else ui.openMenu(LINKED_QUESTIONS.map((x) => x[0]), (_l, li) => { const L = LINKED_QUESTIONS[li]; place(mkQ({ fixed: true, sysName: L[0], title: L[0], type: L[2], answers: defAns(L[2]) })); });
    }, 0));
  };
  const deleteQuestion = (q: BuilderQuestion) => {
    const kids = kidsOf(cur, q.id);
    confirmDel(ctx, kids.length ? `this question and its ${kids.length} follow-up${kids.length > 1 ? 's' : ''}` : 'this question', (w) => { const s = curSec(w); s.questions = s.questions.filter((x) => x.id !== q.id && x.parent !== q.id); });
  };
  const questionProps = (q: BuilderQuestion): Partial<QuestionCardProps> => ({
    'data-qk': q.id,
    'data-key': q.id,
    onFile: (f: File) => { if (f.size > 10485760) { toast('The file is larger than 10 MB'); return; } appApi.q(ctx, q.id, (x) => { x.file = f.name; }); toast('File attached'); },
    onRemoveFile: () => { const file = q.file; appApi.q(ctx, q.id, (x) => { x.file = ''; }); removedToast('File removed', () => appApi.q(ctx, q.id, (x) => { x.file = file; })); },
    /* the preview lists international universities */
    onPreview: () => setPreview(q.id),
    onOpenUniversities: () => go('/universities'),
    onTitle: (v) => appApi.q(ctx, q.id, (x) => { x.title = v; }),
    onNote: (v) => appApi.q(ctx, q.id, (x) => { x.note = v; }),
    onToggleNote: () => appApi.q(ctx, q.id, (x) => { x.noteOpen = !x.noteOpen; }),
    onTypeClick: () => changeType(q),
    onAnswer: (j, v) => appApi.q(ctx, q.id, (x) => { x.answers![j] = v; }),
    onAddAnswer: () => appApi.q(ctx, q.id, (x) => { (x.answers ??= []).push(''); }),
    onDeleteAnswer: (j) => deleteAnswer(q, j),
    onFollowUp: (j) => addFollowUp(q, j),
    onDelete: () => deleteQuestion(q),
    onDuplicate: () => appApi.duplicate(ctx, q.id),
    onToggleHide: () => { appApi.q(ctx, q.id, (x) => { x.hidden = !x.hidden; }); toast(q.hidden ? 'Shown in this program' : 'Hidden from this program'); },
    onRequired: (v) => appApi.q(ctx, q.id, (x) => { x.required = v; }),
  } as Partial<QuestionCardProps>);

  /* ---- recommended sections */
  const openTemplate = (name: string) => {
    const T = RECOMMENDED_SECTIONS.find((t) => t[0] === name);
    if (!T) return;
    const used = new Set(st.sections.flatMap((s) => s.questions.filter((q) => q.fixed).map((q) => q.sysName)));
    setTpl({ src: name, name, items: T[1].map((n) => { const L = LINKED_QUESTIONS.find((x) => x[0] === n); return { key: uid(), fixed: true, sys: n, title: n, type: L ? L[2] : 'Short Answer', on: !used.has(n), already: used.has(n) }; }) });
  };
  const patchTpl = (fn: (t: TplDraft) => TplDraft) => setTpl((t) => (t ? fn(t) : t));
  const addTemplate = () => {
    if (!tpl) return;
    const names = new Set(st.sections.map((x) => x.name));
    const base = (tpl.name || tpl.src).trim() || tpl.src;
    let nm = base, k = 2;
    while (names.has(nm)) nm = `${base} (${k++})`;
    const qs = tpl.items.filter((i) => i.on && !i.already).map((i) => (i.fixed ? mkQ({ fixed: true, sysName: i.sys, title: i.title || i.sys, type: i.type, answers: defAns(i.type) }) : mkQ({ title: i.title, type: i.type, answers: defAns(i.type) })));
    appApi.add(ctx, nm, null, qs, tpl.src);
    setTpl(null);
    toast(`"${nm}" added with ${qs.length} question${qs.length === 1 ? '' : 's'}`);
  };

  const showCoreHint = ctx === 'wiz' && wiz.coreHint && !core.created && !core.sections.length && !wiz.sections.some((x) => x.badge === 'Core');
  return (
    <>
      <ApplicationBuilder
        context={ctx === 'wiz' ? 'program' : 'core'}
        sections={sections}
        sectionIdx={st.secIdx}
        selectedQuestion={st.qSel}
        addedTemplates={st.tplAdded}
        showCoreHint={showCoreHint}
        showCoreBanner={ctx === 'core' && core.bannerOpen}
        onSectionNav={(d) => appApi.nav(ctx, d)}
        onSelectSection={(i) => appApi.select(ctx, i)}
        onDeleteSection={onDeleteSection}
        onRenameSection={(i, name) => { appApi.rename(ctx, i, name); toast('Section renamed'); }}
        onAddSection={onAddSection}
        panelOpen={panel}
        onPanelOpen={(t) => setPane('app', t)}
        onSectionWhen={onSectionWhen}
        onSelectQuestion={(id) => appApi.selectQuestion(ctx, id)}
        onAddFixed={addFixed}
        onAddCustom={addCustom}
        onOpenTemplate={openTemplate}
        onBuildCore={() => go('/core/creation')}
        onCloseCoreHint={() => wizStore.update((w) => { w.coreHint = false; })}
        onCloseBanner={() => coreStore.update((c) => { c.bannerOpen = false; })}
        questionProps={questionProps}
      />
      {preview && cur ? (() => {
        const all: PreviewQuestion[] = cur.questions.map((q) => (isUni(q) ? { ...q, type: 'Dropdown', answers: INTL_UNIS } : q)) as PreviewQuestion[];
        const q = all.find((x) => x.id === preview);
        return q ? <QuestionPreview question={q} all={all} onClose={() => setPreview(null)} /> : null;
      })() : null}
      {addSec ? (
        <AddSectionModal name={addSec.name} when={addSec.when} stage={addSec.stage} stages={stages} errors={addSec.errors}
          onChange={(v) => setAddSec((d) => (d ? { ...d, ...v } : d))} onCancel={() => setAddSec(null)} onAdd={submitAddSec} />
      ) : null}
      {tpl ? (
        <TemplateDialog
          name={tpl.name}
          items={tpl.items}
          onName={(name) => patchTpl((t) => ({ ...t, name }))}
          onToggle={(key, on) => patchTpl((t) => ({ ...t, items: t.items.map((i) => (i.key === key && !i.already ? { ...i, on } : i)) }))}
          onTitle={(key, title) => patchTpl((t) => ({ ...t, items: t.items.map((i) => (i.key === key ? { ...i, title } : i)) }))}
          onTypeClick={(key) => ui.openMenu(TYPE_NAMES, (v) => patchTpl((t) => ({ ...t, items: t.items.map((i) => (i.key === key ? { ...i, type: v } : i)) })), { current: tpl.items.find((i) => i.key === key)?.type, fit: true })}
          onDelete={(key) => patchTpl((t) => ({ ...t, items: t.items.filter((i) => i.key !== key) }))}
          onAddQuestion={() => ui.openMenu(TYPE_NAMES, (v) => patchTpl((t) => ({ ...t, items: [...t.items, { key: uid(), fixed: false, title: '', type: v, on: true }] })), { fit: true })}
          onClose={() => setTpl(null)}
          onAdd={addTemplate}
        />
      ) : null}
    </>
  );
}
