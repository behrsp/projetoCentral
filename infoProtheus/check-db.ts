import { db } from "./src/db";
import { users } from "./src/db/schema";

async function checkUsers() {
  const allUsers = await db.select().from(users);
  console.log("Users in DB:", allUsers.map(u => ({ email: u.email, hasPassword: !!u.password, id: u.id })));
}

checkUsers().catch(console.error);
