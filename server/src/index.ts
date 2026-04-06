import './config/env';
import app from './app';
import { env } from './config/env';
import { startRecurringProcessor } from './jobs/recurringProcessor';

app.listen(env.PORT, () => {
  console.log(`Server running on http://localhost:${env.PORT}`);
  startRecurringProcessor();
});
