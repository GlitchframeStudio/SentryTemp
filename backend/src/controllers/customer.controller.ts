
import { Request, Response } from 'express';
import { query } from '../config/database';

export class CustomerController {
    static async getCustomers(req: Request, res: Response) {
        try {
            const result = await query('SELECT * FROM customers ORDER BY created_at DESC');
            res.json(result.rows);
        } catch (error) {
            console.error('Get Customers Error:', error);
            res.status(500).json({ error: 'Failed to fetch customers' });
        }
    }

    static async createCustomer(req: Request, res: Response) {
        try {
            const { name, email, environment, status, network_cidr } = req.body;
            const result = await query(
                `INSERT INTO customers (name, email, environment, status, network_cidr) 
                 VALUES ($1, $2, $3, $4, $5) RETURNING *`,
                [name, email, environment, status, network_cidr]
            );
            res.status(201).json(result.rows[0]);
        } catch (error) {
            console.error('Create Customer Error:', error);
            res.status(500).json({ error: 'Failed to create customer' });
        }
    }

    static async updateCustomer(req: Request, res: Response) {
        try {
            const { id } = req.params;
            const { name, email, status, systems_count } = req.body;
            const result = await query(
                `UPDATE customers SET name = $1, email = $2, status = $3, systems_count = $4 
                 WHERE id = $5 RETURNING *`,
                [name, email, status, systems_count, id]
            );
            res.json(result.rows[0]);
        } catch (error) {
            console.error('Update Customer Error:', error);
            res.status(500).json({ error: 'Failed to update customer' });
        }
    }

    static async deleteCustomer(req: Request, res: Response) {
        try {
            const { id } = req.params;
            await query('DELETE FROM customers WHERE id = $1', [id]);
            res.json({ message: 'Customer deleted successfully' });
        } catch (error) {
            console.error('Delete Customer Error:', error);
            res.status(500).json({ error: 'Failed to delete customer' });
        }
    }
}

