const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const { authenticateToken } = require('../middleware/auth');

// ─── GET all communities ───
router.get('/', async (req, res) => {
    try {
        const communities = await prisma.community.findMany({
            include: {
                owner: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } },
                members: {
                    where: { status: 'MEMBER' },
                    select: { id: true }
                }
            },
            orderBy: { createdAt: 'desc' }
        });

        const result = communities.map(c => ({
            id: c.id,
            name: c.name,
            description: c.description,
            imageUrl: c.imageUrl,
            ownerId: c.ownerId,
            ownerName: c.owner.name,
            ownerUsername: c.owner.username,
            ownerAvatarColor: c.owner.avatarColor,
            ownerPhotoUrl: c.owner.photoUrl,
            memberCount: c.members.length,
        }));

        res.json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── GET single community with members ───
router.get('/:id', async (req, res) => {
    try {
        const community = await prisma.community.findUnique({
            where: { id: req.params.id },
            include: {
                owner: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } },
                members: {
                    include: {
                        user: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
                    }
                }
            }
        });
        if (!community) return res.status(404).json({ error: 'Community not found' });
        res.json(community);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── CREATE a community (EO only) ───
router.post('/', authenticateToken, async (req, res) => {
    const { name, description, imageUrl } = req.body;
    try {
        if (req.user.role !== 'EO') {
            return res.status(403).json({ error: 'Only Event Organizers can create communities' });
        }
        if (!name) return res.status(400).json({ error: 'Community name is required' });

        const community = await prisma.community.create({
            data: {
                name,
                description: description || null,
                imageUrl: imageUrl || null,
                ownerId: req.user.id,
            }
        });
        res.status(201).json(community);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── JOIN (request to join) ───
router.post('/:id/join', authenticateToken, async (req, res) => {
    try {
        const community = await prisma.community.findUnique({ where: { id: req.params.id } });
        if (!community) return res.status(404).json({ error: 'Community not found' });

        // If user is the owner, they're already an admin
        if (community.ownerId === req.user.id) {
            return res.status(400).json({ error: 'You are the owner of this community' });
        }

        const existing = await prisma.communityMember.findUnique({
            where: { communityId_userId: { communityId: req.params.id, userId: req.user.id } }
        });
        if (existing) return res.status(400).json({ error: 'Already a member or pending', status: existing.status });

        const member = await prisma.communityMember.create({
            data: {
                communityId: req.params.id,
                userId: req.user.id,
                status: 'PENDING',
            }
        });
        res.status(201).json({ status: 'PENDING', member });
    } catch (error) {
        if (error.code === 'P2002') return res.status(400).json({ error: 'Already requested to join' });
        res.status(500).json({ error: error.message });
    }
});

// ─── GET join status for current user ───
router.get('/:id/join-status', authenticateToken, async (req, res) => {
    try {
        const community = await prisma.community.findUnique({ where: { id: req.params.id } });
        if (!community) return res.status(404).json({ error: 'Community not found' });
        if (community.ownerId === req.user.id) return res.json({ status: 'OWNER' });

        const member = await prisma.communityMember.findUnique({
            where: { communityId_userId: { communityId: req.params.id, userId: req.user.id } }
        });
        res.json({ status: member ? member.status : null });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── GET pending join requests (owner only) ───
router.get('/:id/requests', authenticateToken, async (req, res) => {
    try {
        const community = await prisma.community.findUnique({ where: { id: req.params.id } });
        if (!community) return res.status(404).json({ error: 'Community not found' });
        if (community.ownerId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        const requests = await prisma.communityMember.findMany({
            where: { communityId: req.params.id, status: 'PENDING' },
            include: {
                user: { select: { id: true, name: true, username: true, avatarColor: true, photoUrl: true } }
            }
        });
        res.json(requests);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── APPROVE a join request (owner only) ───
router.put('/:id/members/:userId/approve', authenticateToken, async (req, res) => {
    try {
        const community = await prisma.community.findUnique({ where: { id: req.params.id } });
        if (!community) return res.status(404).json({ error: 'Community not found' });
        if (community.ownerId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        const member = await prisma.communityMember.update({
            where: { communityId_userId: { communityId: req.params.id, userId: req.params.userId } },
            data: { status: 'MEMBER' }
        });
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── REJECT a join request (owner only) ───
router.put('/:id/members/:userId/reject', authenticateToken, async (req, res) => {
    try {
        const community = await prisma.community.findUnique({ where: { id: req.params.id } });
        if (!community) return res.status(404).json({ error: 'Community not found' });
        if (community.ownerId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        const member = await prisma.communityMember.update({
            where: { communityId_userId: { communityId: req.params.id, userId: req.params.userId } },
            data: { status: 'REJECTED' }
        });
        res.json(member);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// ─── DELETE community (owner only) ───
router.delete('/:id', authenticateToken, async (req, res) => {
    try {
        const community = await prisma.community.findUnique({ where: { id: req.params.id } });
        if (!community) return res.status(404).json({ error: 'Community not found' });
        if (community.ownerId !== req.user.id) return res.status(403).json({ error: 'Unauthorized' });

        await prisma.communityMember.deleteMany({ where: { communityId: req.params.id } });
        await prisma.community.delete({ where: { id: req.params.id } });
        res.json({ message: 'Community deleted' });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

module.exports = router;
