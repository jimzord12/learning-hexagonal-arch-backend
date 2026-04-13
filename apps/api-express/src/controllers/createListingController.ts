import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';

import { type CreateListingUseCase } from '@repo/application';

const createListingSchema = z.object({
  title: z.string().trim().min(1),
  price: z.coerce.number().positive(),
  propertyId: z.string().trim().min(1),
});

export function createListingController(createListingUseCase: CreateListingUseCase): Router {
  const router = Router();

  router.post('/', async (request: Request, response: Response, next: NextFunction) => {
    try {
      const listing = await createListingUseCase.execute(createListingSchema.parse(request.body));

      response.status(201).json({
        id: listing.id,
        title: listing.title,
        price: listing.price.value,
        propertyId: listing.propertyId,
        createdAt: listing.createdAt.toISOString(),
      });
    } catch (error) {
      next(error);
    }
  });

  return router;
}
