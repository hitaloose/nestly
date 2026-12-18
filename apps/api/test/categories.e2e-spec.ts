import { INestApplication } from '@nestjs/common';
import { StartedPostgreSqlContainer } from '@testcontainers/postgresql';
import request from 'supertest';
import { startPostgresContainer } from '../src/shared/testing/postgres-test-database';
import { createTestApp } from './create-test-app';

const DEFAULT_CATEGORY_COUNT = 11;
const UNKNOWN_ID = '9f9f9f9f-9f9f-4f9f-8f9f-9f9f9f9f9f9f';

describe('/api/categories (e2e)', () => {
  let container: StartedPostgreSqlContainer;
  let app: INestApplication;

  beforeAll(async () => {
    container = await startPostgresContainer();
    app = await createTestApp(container.getConnectionUri());
  });

  afterAll(async () => {
    await app?.close();
    await container?.stop();
  });

  const api = () => request(app.getHttpServer());

  it('seeds the default categories in alphabetical order on the first start', async () => {
    const response = await api().get('/api/categories');

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(DEFAULT_CATEGORY_COUNT);
    expect(response.body[0]).toEqual({
      id: expect.any(String),
      name: 'Assinaturas',
      color: '#1F6F8B',
      archived: false,
    });
  });

  it('does not seed again when the app restarts', async () => {
    const restarted = await createTestApp(container.getConnectionUri());
    await restarted.close();

    const response = await api().get('/api/categories');

    expect(response.body).toHaveLength(DEFAULT_CATEGORY_COUNT);
  });

  it('creates a category', async () => {
    const response = await api()
      .post('/api/categories')
      .send({ name: 'Farmácia', color: '#b23a48' });

    expect(response.status).toBe(201);
    expect(response.body).toEqual({
      id: expect.any(String),
      name: 'Farmácia',
      color: '#B23A48',
      archived: false,
    });
  });

  it('answers 409 for a name that only differs by accents', async () => {
    const response = await api().post('/api/categories').send({ name: 'saude', color: '#B23A48' });

    expect(response.status).toBe(409);
    expect(response.body.error).toBe('CategoryNameAlreadyExistsError');
  });

  it('answers 422 for an invalid color', async () => {
    const response = await api().post('/api/categories').send({ name: 'Pets', color: 'blue' });

    expect(response.status).toBe(422);
    expect(response.body.error).toBe('InvalidCategoryColorError');
  });

  it('answers 400 when the name is missing', async () => {
    const response = await api().post('/api/categories').send({ color: '#B23A48' });

    expect(response.status).toBe(400);
  });

  it('renames and recolors a category', async () => {
    const created = await api().post('/api/categories').send({ name: 'Pet', color: '#7A5F17' });

    const response = await api()
      .patch(`/api/categories/${created.body.id}`)
      .send({ name: 'Pets', color: '#5E6863' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({ name: 'Pets', color: '#5E6863' });
  });

  it('archives and unarchives a category', async () => {
    const created = await api().post('/api/categories').send({ name: 'Viagem', color: '#1F6F8B' });

    const archived = await api().post(`/api/categories/${created.body.id}/archive`);
    const unarchived = await api().post(`/api/categories/${created.body.id}/unarchive`);

    expect(archived.status).toBe(200);
    expect(archived.body.archived).toBe(true);
    expect(unarchived.status).toBe(200);
    expect(unarchived.body.archived).toBe(false);
  });

  it('answers 404 for an unknown category', async () => {
    const response = await api().post(`/api/categories/${UNKNOWN_ID}/archive`);

    expect(response.status).toBe(404);
    expect(response.body.error).toBe('CategoryNotFoundError');
  });

  it('answers 400 for an id that is not a uuid', async () => {
    const response = await api().patch('/api/categories/not-a-uuid').send({ name: 'Pets' });

    expect(response.status).toBe(400);
  });
});
