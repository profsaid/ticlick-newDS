// Page `CreateReview` — ../routes.ts says which route renders it.
import { ReviewPage } from '@crm/shared/wizard/ReviewPage';

/** `#create/review` — last step: review and publish the program. */
export const Default = () => <ReviewPage ctx="wiz" />;
