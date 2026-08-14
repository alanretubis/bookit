import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

describe('core schema (integration)', () => {
  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates one row per entity and resolves relations through FKs', async () => {
    const suffix = Date.now();

    const owner = await prisma.user.create({
      data: { name: 'Owner Olive', email: `owner-${suffix}@bookit.test`, role: 'ADMIN' },
    });

    const salon = await prisma.salon.create({
      data: {
        name: 'Test Salon',
        address: '1 Main St',
        timezone: 'America/New_York',
        ownerId: owner.id,
      },
    });

    const staff = await prisma.user.create({
      data: {
        name: 'Stylist Sam',
        email: `staff-${suffix}@bookit.test`,
        role: 'STAFF',
        salonId: salon.id,
      },
    });

    const customer = await prisma.user.create({
      data: { name: 'Customer Casey', email: `customer-${suffix}@bookit.test`, role: 'CUSTOMER' },
    });

    const service = await prisma.service.create({
      data: {
        name: 'Haircut',
        durationMinutes: 30,
        price: '35.00',
        salonId: salon.id,
      },
    });

    await prisma.staffService.create({
      data: { staffId: staff.id, serviceId: service.id },
    });

    await prisma.availability.create({
      data: {
        staffId: staff.id,
        dayOfWeek: 1,
        startTime: '09:00',
        endTime: '17:00',
      },
    });

    const booking = await prisma.booking.create({
      data: {
        customerId: customer.id,
        staffId: staff.id,
        salonId: salon.id,
        serviceId: service.id,
        startTime: new Date('2026-09-01T14:00:00Z'),
        endTime: new Date('2026-09-01T14:30:00Z'),
      },
    });

    const review = await prisma.review.create({
      data: { bookingId: booking.id, rating: 5, comment: 'Great cut' },
    });

    const found = await prisma.salon.findUniqueOrThrow({
      where: { id: salon.id },
      include: {
        owner: true,
        staff: true,
        services: { include: { staffServices: true } },
        bookings: { include: { review: true, customer: true, staff: true, service: true } },
      },
    });

    expect(found.owner.id).toBe(owner.id);
    expect(found.staff.map((s) => s.id)).toContain(staff.id);
    expect(found.services[0].staffServices[0].staffId).toBe(staff.id);
    expect(found.bookings[0].review?.id).toBe(review.id);
    expect(found.bookings[0].customer.id).toBe(customer.id);

    // Cleanup — respect FK order (children before parents).
    await prisma.review.delete({ where: { id: review.id } });
    await prisma.booking.delete({ where: { id: booking.id } });
    await prisma.staffService.delete({
      where: { staffId_serviceId: { staffId: staff.id, serviceId: service.id } },
    });
    await prisma.availability.deleteMany({ where: { staffId: staff.id } });
    await prisma.service.delete({ where: { id: service.id } });
    await prisma.user.delete({ where: { id: customer.id } });
    await prisma.user.delete({ where: { id: staff.id } });
    await prisma.salon.delete({ where: { id: salon.id } });
    await prisma.user.delete({ where: { id: owner.id } });
  });
});
