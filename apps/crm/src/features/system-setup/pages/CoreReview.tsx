// Page `CoreReview` — ../routes.ts says which route renders it.
import { ReviewPage } from '@crm/shared/wizard/ReviewPage';

/** `#core/review` — review and publish the Exchange core application. */
export const Default = () => <ReviewPage ctx="core" />;
