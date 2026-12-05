
import { Router } from 'express';
import { CustomerController } from '../controllers/customer.controller';
import { asyncHandler } from '../middleware/error.middleware';

const router = Router();

/**
 * @swagger
 * /api/customers:
 *   get:
 *     tags: [Customers]
 *     summary: Get all customers
 *     responses:
 *       200:
 *         description: List of customers
 */
router.get('/', asyncHandler(CustomerController.getCustomers));

/**
 * @swagger
 * /api/customers:
 *   post:
 *     tags: [Customers]
 *     summary: Create new customer
 *     responses:
 *       201:
 *         description: Created customer
 */
router.post('/', asyncHandler(CustomerController.createCustomer));

/**
 * @swagger
 * /api/customers/{id}:
 *   put:
 *     tags: [Customers]
 *     summary: Update customer
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Updated customer
 */
router.put('/:id', asyncHandler(CustomerController.updateCustomer));

/**
 * @swagger
 * /api/customers/{id}:
 *   delete:
 *     tags: [Customers]
 *     summary: Delete customer
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *     responses:
 *       200:
 *         description: Customer deleted
 */
router.delete('/:id', asyncHandler(CustomerController.deleteCustomer));

export default router;

