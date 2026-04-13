import { Router, type NextFunction, type Request, type Response } from 'express';
import { z } from 'zod';

import { type SearchPropertiesUseCase } from '@repo/application';

const searchPropertiesSchema = z.object({
  term: z.string().trim().min(2),
});

export function createPropertySearchController(
  searchPropertiesUseCase: SearchPropertiesUseCase,
): Router {
  const router = Router();

  router.get('/', async (request: Request, response: Response, next: NextFunction) => {
    try {
      const { term } = searchPropertiesSchema.parse(request.query);
      const properties = await searchPropertiesUseCase.execute({ term });

      response.json(
        properties.map((property) => ({
          id: property.id,
          address: property.address.value,
          squareMeters: property.squareMeters,
        })),
      );
    } catch (error) {
      next(error);
    }
  });

  return router;
}
