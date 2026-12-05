
import { query, testConnection } from '../config/database';

async function test() {
    try {
        console.log("Testing connection...");
        const connected = await testConnection();
        console.log("Connected:", connected);

        if (!connected) return;

        console.log("Running simple SELECT...");
        const res = await query('SELECT 1 as val');
        console.log("Result:", res);

        console.log("Running parameter SELECT...");
        const res2 = await query('SELECT $1 as val', [123]);
        console.log("Result 2:", res2);

    } catch (e) {
        console.error("Test failed:", e);
    }
}

test();

