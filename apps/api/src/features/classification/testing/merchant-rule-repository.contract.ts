import { CategoryWriter } from '../../categories/application/ports/category.writer';
import { Category } from '../../categories/domain/category';
import { CategoryColor } from '../../categories/domain/category-color';
import { CategoryName } from '../../categories/domain/category-name';
import { MerchantRuleReader } from '../application/ports/merchant-rule.reader';
import { MerchantRuleWriter } from '../application/ports/merchant-rule.writer';
import { MerchantRule } from '../domain/merchant-rule';

export type MerchantRuleRepository = MerchantRuleReader & MerchantRuleWriter;

export interface MerchantRuleRepositoryFixture {
  rules: MerchantRuleRepository;
  categories: CategoryWriter;
}

const RESTAURANTS_ID = 'b194a2cd-d5e6-47f8-8019-3b4c5d6e7f89';
const TRANSPORT_ID = 'c2a5b3de-e6f7-4809-912a-4c5d6e7f8091';
const IFOOD_RULE_ID = 'd3b6c4ef-f708-491a-a23b-5d6e7f8091a2';
const UBER_RULE_ID = 'e4c7d5f0-0819-4a2b-b34c-6e7f8091a2b3';
const RAPPI_RULE_ID = 'f5d8e601-192a-4b3c-845d-7f8091a2b3c4';

function buildCategory(id: string, name: string): Category {
  return Category.create({
    id,
    name: CategoryName.create(name),
    color: CategoryColor.create('#A4541A'),
  });
}

function buildRule(id: string, merchantKey: string, categoryId: string): MerchantRule {
  return MerchantRule.create({ id, merchantKey, categoryId });
}

export function describeMerchantRuleRepositoryContract(
  createFixture: () => Promise<MerchantRuleRepositoryFixture>,
): void {
  let repository: MerchantRuleRepository;

  beforeEach(async () => {
    const fixture = await createFixture();
    await fixture.categories.saveMany([
      buildCategory(RESTAURANTS_ID, 'Restaurantes'),
      buildCategory(TRANSPORT_ID, 'Transporte'),
    ]);
    repository = fixture.rules;
  });

  it('finds the rules of the given merchants', async () => {
    await repository.save(buildRule(IFOOD_RULE_ID, 'ifood', RESTAURANTS_ID));
    await repository.save(buildRule(UBER_RULE_ID, 'uber', TRANSPORT_ID));

    const found = await repository.findByMerchantKeys(['ifood', 'padaria']);

    expect(found).toHaveLength(1);
    expect(found[0]?.id).toBe(IFOOD_RULE_ID);
    expect(found[0]?.merchantKey).toBe('ifood');
    expect(found[0]?.categoryId).toBe(RESTAURANTS_ID);
  });

  it('answers an empty list for no merchants', async () => {
    await repository.save(buildRule(IFOOD_RULE_ID, 'ifood', RESTAURANTS_ID));

    expect(await repository.findByMerchantKeys([])).toEqual([]);
  });

  it('updates a rule saved again', async () => {
    const rule = buildRule(IFOOD_RULE_ID, 'ifood', RESTAURANTS_ID);
    await repository.save(rule);

    rule.reassignTo(TRANSPORT_ID);
    await repository.save(rule);

    const [found] = await repository.findByMerchantKeys(['ifood']);
    expect(found?.categoryId).toBe(TRANSPORT_ID);
  });

  it('counts the rules of each category', async () => {
    await repository.save(buildRule(IFOOD_RULE_ID, 'ifood', RESTAURANTS_ID));
    await repository.save(buildRule(RAPPI_RULE_ID, 'rappi', RESTAURANTS_ID));
    await repository.save(buildRule(UBER_RULE_ID, 'uber', TRANSPORT_ID));

    const counts = await repository.countByCategory();

    expect([...counts].sort((a, b) => b.count - a.count)).toEqual([
      { categoryId: RESTAURANTS_ID, count: 2 },
      { categoryId: TRANSPORT_ID, count: 1 },
    ]);
  });
}
