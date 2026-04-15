import { router, publicProcedure } from "../_core/trpc";
import { VoucherService } from "../services/voucher-service";
import { z } from "zod";

export const vouchersRouter = router({
  getUserVouchers: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await VoucherService.getUserVouchers(input.userAccountId);
    }),

  getActiveVouchers: publicProcedure
    .input(z.object({ userAccountId: z.number() }))
    .query(async ({ input }) => {
      return await VoucherService.getActiveVouchers(input.userAccountId);
    }),

  getVoucherByCode: publicProcedure
    .input(z.object({ voucherCode: z.string() }))
    .query(async ({ input }) => {
      return await VoucherService.getVoucherByCode(input.voucherCode);
    }),

  createVoucher: publicProcedure
    .input(
      z.object({
        userAccountId: z.number(),
        procedureType: z.string(),
        procedureName: z.string(),
        providerId: z.number().optional(),
        providerName: z.string(),
        purchasePrice: z.string(),
        expiryDate: z.string(),
        moneyBackGuarantee: z.boolean().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const expiryDate = new Date(input.expiryDate);
      const voucherId = VoucherService.generateVoucherId();
      const voucherCode = VoucherService.generateVoucherCode();
      return await VoucherService.createVoucher({
        userAccountId: input.userAccountId,
        procedureType: input.procedureType,
        procedureName: input.procedureName,
        providerId: input.providerId,
        providerName: input.providerName,
        purchasePrice: input.purchasePrice,
        expiryDate,
        moneyBackGuarantee: input.moneyBackGuarantee || true,
        voucherId,
        voucherCode,
      });
    }),

  useVoucher: publicProcedure
    .input(z.object({ voucherId: z.number() }))
    .mutation(async ({ input }) => {
      return await VoucherService.useVoucher(input.voucherId);
    }),

  refundVoucher: publicProcedure
    .input(
      z.object({
        voucherId: z.number(),
        refundAmount: z.string(),
      })
    )
    .mutation(async ({ input }) => {
      return await VoucherService.refundVoucher(input.voucherId, input.refundAmount);
    }),

  generateVoucherCode: publicProcedure.query(() => {
    return VoucherService.generateVoucherCode();
  }),
});
