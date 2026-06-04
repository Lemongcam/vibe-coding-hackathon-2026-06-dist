import { Router } from 'express'
import { prisma } from '../lib/db'

const router = Router()

// #3: trim, drop empties, and de-duplicate so the same tag is never stored twice
function normalizeTags(tags: unknown): string[] {
  if (!Array.isArray(tags)) return []
  return [...new Set(tags.map((t: string) => t.trim()).filter(Boolean))]
}

router.get('/', async (req, res) => {
  const { q, tag } = req.query as { q?: string; tag?: string }

  const meetings = await prisma.meeting.findMany({
    where: {
      AND: [
        q
          ? {
              OR: [
                { title: { contains: q, mode: 'insensitive' } },
                { body: { contains: q, mode: 'insensitive' } },
              ],
            }
          : {},
        tag ? { tags: { has: tag } } : {},
      ],
    },
    orderBy: { meetingDate: 'desc' },
  })
  res.json(meetings)
})

router.get('/:id', async (req, res) => {
  const meeting = await prisma.meeting.findUnique({
    where: { id: req.params.id },
  })
  if (!meeting) {
    return res.status(404).json({ error: 'Not found' })
  }
  res.json(meeting)
})

router.post('/', async (req, res) => {
  const { title, body, meetingDate, tags } = req.body

  if (!title || typeof title !== 'string' || title.trim() === '') {
    return res.status(400).json({ error: 'title is required' })
  }
  if (!meetingDate || isNaN(Date.parse(meetingDate))) {
    return res.status(400).json({ error: 'meetingDate must be a valid date' })
  }

  const meeting = await prisma.meeting.create({
    data: {
      title: title.trim(),
      body: body ?? '',
      meetingDate: new Date(meetingDate),
      tags: normalizeTags(tags),
    },
  })
  res.status(201).json(meeting)
})

router.put('/:id', async (req, res) => {
  const { title, body, meetingDate, tags } = req.body

  if (title !== undefined && (typeof title !== 'string' || title.trim() === '')) {
    return res.status(400).json({ error: 'title cannot be empty' })
  }
  if (meetingDate !== undefined && isNaN(Date.parse(meetingDate))) {
    return res.status(400).json({ error: 'meetingDate must be a valid date' })
  }

  const meeting = await prisma.meeting.update({
    where: { id: req.params.id },
    data: {
      ...(title !== undefined && { title: title.trim() }),
      ...(body !== undefined && { body }),
      ...(meetingDate !== undefined && { meetingDate: new Date(meetingDate) }),
      ...(tags !== undefined && { tags: normalizeTags(tags) }),
    },
  })
  res.json(meeting)
})

router.delete('/:id', async (req, res) => {
  await prisma.meeting.delete({
    where: { id: req.params.id },
  })
  res.status(204).end()
})

export default router
