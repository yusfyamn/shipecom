import { createFirstOwner } from "../src/server/auth/owner"
import { closeDb } from "../src/server/db/drizzle"

async function main() {
 if (!process.env.DATABASE_URL?.trim()) throw new Error("Set DATABASE_URL explicitly.")
 if (process.stdin.isTTY) throw new Error("Pipe the initial password via stdin.")
 let password = ""
 for await (const chunk of process.stdin.setEncoding("utf8")) password += chunk
 await createFirstOwner(process.argv[2] ?? "", password.replace(/\r?\n$/, ""))
 console.log("Owner created.")
}

main().catch(error => {
 console.error(error instanceof Error && !error.cause ? error.message : "Owner creation failed. Check the database and staff email.")
 process.exitCode = 1
}).finally(closeDb)
