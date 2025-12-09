import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";
import * as db from "./db";

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
    updateWallet: protectedProcedure
      .input(z.object({ walletAddress: z.string().length(42) }))
      .mutation(async ({ ctx, input }) => {
        await db.updateUserWallet(ctx.user.id, input.walletAddress);
        return { success: true };
      }),
  }),

  raffles: router({
    create: protectedProcedure
      .input(z.object({
        title: z.string().min(1).max(255),
        description: z.string().min(1),
        prizeDescription: z.string().min(1),
        ticketPriceEth: z.string(),
        maxParticipants: z.number().int().positive(),
        endsAt: z.date(),
        contractAddress: z.string().length(42).optional(),
        transactionHash: z.string().length(66).optional(),
      }))
      .mutation(async ({ ctx, input }) => {
        const raffleId = await db.createRaffle({
          creatorId: ctx.user.id,
          ...input,
        });
        return { raffleId };
      }),

    list: publicProcedure.query(async () => {
      return db.getActiveRaffles();
    }),

    getById: publicProcedure
      .input(z.object({ id: z.number().int() }))
      .query(async ({ input }) => {
        return db.getRaffleById(input.id);
      }),

    myCreated: protectedProcedure.query(async ({ ctx }) => {
      return db.getRafflesByCreator(ctx.user.id);
    }),

    myJoined: protectedProcedure.query(async ({ ctx }) => {
      return db.getUserRaffles(ctx.user.id);
    }),
  }),

  tickets: router({
    purchase: protectedProcedure
      .input(z.object({
        raffleId: z.number().int(),
        walletAddress: z.string().length(42),
        transactionHash: z.string().length(66),
      }))
      .mutation(async ({ ctx, input }) => {
        // Create ticket
        const ticketId = await db.createTicket({
          raffleId: input.raffleId,
          userId: ctx.user.id,
          walletAddress: input.walletAddress,
          transactionHash: input.transactionHash,
        });

        // Update raffle participant count
        await db.updateRaffleParticipants(input.raffleId);

        return { ticketId };
      }),

    getByRaffle: publicProcedure
      .input(z.object({ raffleId: z.number().int() }))
      .query(async ({ input }) => {
        return db.getTicketsByRaffle(input.raffleId);
      }),

    myTickets: protectedProcedure.query(async ({ ctx }) => {
      return db.getTicketsByUser(ctx.user.id);
    }),
  }),
});

export type AppRouter = typeof appRouter;
