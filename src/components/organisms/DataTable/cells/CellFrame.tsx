import { useLayoutEffect } from 'react';
import type { ReactNode } from 'react';

export interface CellFrameProps {
  /** Column width in px. */
  width?: number;
  /** The cell is in the last column of the table (the table styles its buttons' icons grey). Default: a column in the middle. */
  last?: boolean;
  children?: ReactNode;
}

/** A table cell on its own: one `td` of a `.tbl`, so the cell gets the table's rules (padding, 56 px row, ellipsis). Used by the cell stories; the DataTable draws the real rows. */
export function CellFrame({ width = 220, last = false, children }: CellFrameProps) {
  // the v1.0.0 table is the "new" table style: 16 rules of the prototype's CSS are scoped to `body.tnew`
  useLayoutEffect(() => {
    document.body.classList.add('tnew');
    return () => document.body.classList.remove('tnew');
  }, []);
  return (
    <table data-v1="" className="tbl" style={{ width: last ? width : width + 40, tableLayout: 'fixed' }}>
      <colgroup><col style={{ width }} />{last ? null : <col style={{ width: 40 }} />}</colgroup>
      <tbody>
        <tr>
          <td>{children}</td>
          {last ? null : <td />}
        </tr>
      </tbody>
    </table>
  );
}
