import 'dotenv/config'
import Fastify from 'fastify'
import { PrismaClient } from "@prisma/client"
import { PrismaPg } from "@prisma/adapter-pg"
import { Pool } from "pg"

const fastify = Fastify()

const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const adapter = new PrismaPg(pool)
const prisma = new PrismaClient({ adapter })

fastify.get('/todos', async () => {
  return await prisma.todo.findMany()
})

fastify.post('/todos', async (request) => {
  const { title } = request.body as { title: string }
  return await prisma.todo.create({ data: { title } })
})

fastify.put('/todos/:id', async (request) => {
  const { id } = request.params as { id: string }
  const { title } = request.body as { title: string }
  
  return await prisma.todo.update({
    where: { id },
    data: { title }
  })
})

fastify.delete('/todos/:id', async (request, reply) => {
  const { id } = request.params as { id: string }
  await prisma.todo.delete({ where: { id } })
  return reply.status(204).send()
})

const start = async () => {
  try {
    await fastify.listen({ port: 3333, host: '0.0.0.0' })
    console.log("🚀 Back online com Adapter em http://localhost:3333")
  } catch (err) {
    console.error(err)
    process.exit(1)
  }
}
start()