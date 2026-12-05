
import { UserService } from '../services/UserService';
import { getDb } from '../config/database';

async function test() {
    try {
        console.log("Checking DB connection...");
        await getDb(); // Init DB

        console.log("Creating user...");
        try {
            const suffix = Math.floor(Math.random() * 10000);
            const user = await UserService.createUser({
                username: `debuguser${suffix}`,
                email: `debug${suffix}@test.com`,
                password_hash: 'hash',
                role: 'user'
            });
            console.log("User created:", user);

            console.log("Finding user...");
            const found = await UserService.findByEmail(user.email);
            console.log("User found:", found);

        } catch (e: any) {
            console.error("Operation failed:", e.message);
            console.error("Stack:", e.stack);
        }

    } catch (e) {
        console.error("Test setup failed:", e);
    }
}

test();

