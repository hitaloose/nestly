import { Logger } from '@nestjs/common';
import { RecurringTestWorld } from '../../../recurring/testing/recurring-test-world';
import { RecurringCardChargeLinker } from './recurring-card-charge-linker';

describe('RecurringCardChargeLinker', () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('links the card charges', async () => {
    const { linkCardCharges } = new RecurringTestWorld();
    const execute = jest.spyOn(linkCardCharges, 'execute');

    await new RecurringCardChargeLinker(linkCardCharges).linkCharges();

    expect(execute).toHaveBeenCalledTimes(1);
  });

  it('only logs a failure, since the purchases were already imported', async () => {
    const logError = jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const { linkCardCharges } = new RecurringTestWorld();
    jest.spyOn(linkCardCharges, 'execute').mockRejectedValue(new Error('Database is down'));

    await new RecurringCardChargeLinker(linkCardCharges).linkCharges();

    expect(logError).toHaveBeenCalledWith(expect.stringContaining('Database is down'));
  });
});
