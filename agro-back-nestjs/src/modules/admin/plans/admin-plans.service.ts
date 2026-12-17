import { ConflictException, Injectable, NotFoundException } from '@nestjs/common'
import { Prisma } from '@prisma/client'
import { PrismaService } from 'src/core/prisma/prisma.module'
import { CreatePlanDto, UpdatePlanDto } from './dto/admin-plan.dto'

const PLAN_SELECT = {
    id: true,
    name: true,
    price: true,
    maxListings: true,
    maxFeatured: true,
    allowsBanner: true,
    features: true,
    isActive: true,
    createdAt: true,
    _count: { select: { subscriptions: true } },
} satisfies Prisma.PlanSelect

type PlanRow = Prisma.PlanGetPayload<{ select: typeof PLAN_SELECT }>

function toPlan({ price, _count, ...plan }: PlanRow) {
    return { ...plan, price: Number(price), subscriptions: _count.subscriptions }
}

@Injectable()
export class AdminPlansService {

    constructor(private readonly prisma: PrismaService) { }

    async findAll() {
        const plans = await this.prisma.plan.findMany({
            orderBy: [{ price: 'asc' }, { name: 'asc' }],
            select: PLAN_SELECT,
        })
        return plans.map(toPlan)
    }

    async create(dto: CreatePlanDto) {
        try {
            const plan = await this.prisma.plan.create({
                data: { ...dto, features: dto.features.map((f) => f.trim()).filter(Boolean) },
                select: PLAN_SELECT,
            })
            return toPlan(plan)
        } catch (error) {
            this.rethrow(error)
        }
    }

    async update(id: string, dto: UpdatePlanDto) {
        try {
            const plan = await this.prisma.plan.update({
                where: { id },
                data: {
                    ...dto,
                    ...(dto.features && { features: dto.features.map((f) => f.trim()).filter(Boolean) }),
                },
                select: PLAN_SELECT,
            })
            return toPlan(plan)
        } catch (error) {
            this.rethrow(error)
        }
    }

    //- Un plan con suscripciones no se borra: se desactiva (deja de ofrecerse, nadie lo pierde)
    async remove(id: string) {
        const plan = await this.prisma.plan.findUnique({
            where: { id },
            select: { _count: { select: { subscriptions: true } } },
        })
        if (!plan) throw new NotFoundException('Plan no encontrado')

        if (plan._count.subscriptions > 0) {
            throw new ConflictException(
                `Tiene ${plan._count.subscriptions} suscripciones. Desactivalo en vez de borrarlo.`,
            )
        }

        await this.prisma.plan.delete({ where: { id } })
        return { ok: true }
    }

    private rethrow(error: unknown): never {
        if (error instanceof Prisma.PrismaClientKnownRequestError) {
            if (error.code === 'P2002') throw new ConflictException('Ya existe un plan con ese nombre')
            if (error.code === 'P2025') throw new NotFoundException('Plan no encontrado')
        }
        throw error
    }
}