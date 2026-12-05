import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
} from '@nestjs/common';
import { CurrentUser } from '../../auth/presentation/current-user.decorator';
import { Roles } from '../../auth/presentation/roles.decorator';
import type { AuthenticatedUser } from '../../auth/domain/user';
import {
  CheckUpcExistsUseCase,
  type UpcExistsView,
} from '../application/check-upc-exists.use-case';
import { CreateProductUseCase } from '../application/create-product.use-case';
import { DeleteProductUseCase } from '../application/delete-product.use-case';
import { GetProductUseCase } from '../application/get-product.use-case';
import { ListProductsUseCase } from '../application/list-products.use-case';
import type { ProductPageView, ProductView } from '../application/product.view';
import { UpdateProductUseCase } from '../application/update-product.use-case';
import { ProductFormDto } from './product-form.dto';
import { ListProductsQueryDto, UpcExistsQueryDto } from './product-queries.dto';

@Controller('products')
export class ProductsController {
  constructor(
    private readonly listProducts: ListProductsUseCase,
    private readonly getProduct: GetProductUseCase,
    private readonly createProduct: CreateProductUseCase,
    private readonly updateProduct: UpdateProductUseCase,
    private readonly deleteProduct: DeleteProductUseCase,
    private readonly checkUpcExists: CheckUpcExistsUseCase,
  ) {}

  @Get()
  list(@Query() query: ListProductsQueryDto): Promise<ProductPageView> {
    return this.listProducts.execute({
      page: query.page,
      pageSize: query.pageSize,
      search: query.search,
    });
  }

  @Get('exists')
  exists(@Query() query: UpcExistsQueryDto): Promise<UpcExistsView> {
    return this.checkUpcExists.execute(query.upcCode, query.excludeId);
  }

  @Get(':id')
  detail(@Param('id', ParseIntPipe) id: number): Promise<ProductView> {
    return this.getProduct.execute(id);
  }

  @Roles('admin')
  @Post()
  create(
    @Body() body: ProductFormDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ProductView> {
    return this.createProduct.execute({ ...body, actor: user.username });
  }

  @Roles('admin')
  @Put(':id')
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() body: ProductFormDto,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<ProductView> {
    return this.updateProduct.execute({ ...body, id, actor: user.username });
  }

  @Roles('admin')
  @Delete(':id')
  @HttpCode(204)
  remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.deleteProduct.execute(id);
  }
}
