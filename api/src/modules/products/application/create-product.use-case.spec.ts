import { CategoryNotFoundError } from '../../../shared/domain/category-not-found.error';
import {
  InvalidUpcCodeError,
  SubcategoryNotInCategoryError,
  UpcAlreadyExistsError,
} from '../domain/product.errors';
import { CreateProductUseCase } from './create-product.use-case';
import {
  FixedClock,
  InMemoryClassificationLookup,
  InMemoryProductRepository,
} from './in-memory-products';
import type { ProductFormCommand } from './product.commands';

const NOW = new Date('2026-03-01T10:00:00.000Z');

const validCommand: ProductFormCommand = {
  upcCode: '123456789012',
  upcDescription: '  Leche Entera 1L  ',
  categoryCode: 'lac',
  subCategoryCode: 'lac-lec',
  actor: 'admin@prueba.local',
};

function buildUseCase(): CreateProductUseCase {
  return new CreateProductUseCase(
    new InMemoryProductRepository(),
    new InMemoryClassificationLookup(),
    new FixedClock(NOW),
  );
}

describe('CreateProductUseCase', () => {
  it('crea el producto con la auditoría del servidor', async () => {
    const view = await buildUseCase().execute(validCommand);
    expect(view).toEqual({
      id: 1,
      upcCode: '123456789012',
      upcDescription: 'Leche Entera 1L',
      categoryCode: 'LAC',
      subCategoryCode: 'LAC-LEC',
      dateAdded: '2026-03-01T10:00:00Z',
      updatedDate: '2026-03-01T10:00:00Z',
      addedBy: 'admin@prueba.local',
      modifiedBy: 'admin@prueba.local',
    });
  });

  it('rechaza un UPC que no tiene 12 dígitos', async () => {
    await expect(
      buildUseCase().execute({ ...validCommand, upcCode: '123' }),
    ).rejects.toBeInstanceOf(InvalidUpcCodeError);
  });

  it('rechaza un UPC repetido', async () => {
    const useCase = buildUseCase();
    await useCase.execute(validCommand);
    await expect(useCase.execute(validCommand)).rejects.toBeInstanceOf(
      UpcAlreadyExistsError,
    );
  });

  it('rechaza una categoría inexistente', async () => {
    await expect(
      buildUseCase().execute({ ...validCommand, categoryCode: 'XXX' }),
    ).rejects.toBeInstanceOf(CategoryNotFoundError);
  });

  it('rechaza una subcategoría que no pertenece a la categoría', async () => {
    await expect(
      buildUseCase().execute({ ...validCommand, categoryCode: 'BEB' }),
    ).rejects.toBeInstanceOf(SubcategoryNotInCategoryError);
  });
});
