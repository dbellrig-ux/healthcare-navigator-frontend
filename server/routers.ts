import { z } from "zod";
import { COOKIE_NAME } from "../shared/const.js";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router } from "./_core/trpc";
import { invokeLLM } from "./_core/llm";
import { authService } from "./services/auth-service";
import { serifHealthService } from "./services/serif-health";
import { pverifyService } from "./services/pverify";
import { rxutilityService } from "./services/rxutility";
import { trumprxService } from "./services/trumprx";
import { telemedicineService } from "./services/telemedicine";
import { mentalHealthService } from "./services/mental-health";
import * as yelpService from "./services/yelp";
import { searchCostPlusDrugs, formatMedicationForChat, compareMedicationPrices } from "./services/cost-plus-drugs";
import { searchSaritProcedures, formatProcedureForChat, compareProcedurePrices } from "./services/sarit-api";
import * as insuranceService from "./services/insurance-service";
import { insuranceRouter } from "./routers/insurance";
import { pricingRouter } from "./routers/pricing";
import { vendorRouter } from "./routers/vendor";
import { appointmentRouter } from "./routers/appointment";
import { rewardsRouter } from "./routers/rewards";
import { qualityRouter } from "./routers/quality";
import { vouchersRouter } from "./routers/vouchers";
import { careCreditRouter } from "./routers/carecredit";
import { fdaDrugsRouter } from "./routers/fda-drugs";
import { opioidTreatmentRouter } from "./routers/opioid-treatment";
import { cmsDrugCoverageRouter } from "./routers/cms-drug-coverage";
import { cmsProviderNetworkRouter } from "./routers/cms-provider-network";
import { procedureProviderRouter } from "./routers/procedure-provider";
import { trumpRxRouter } from "./routers/trump-rx";
import { medicationPricingRouter } from "./routers/medication-pricing";
import { procedurePricingRouter } from "./routers/procedure-pricing";
import { userRouter } from "./routers/user";


export const appRouter = router({
  // if you need to use socket.io, read and register route in server/_core/index.ts, all api should start with '/api/' so that the gateway can route correctly
  system: systemRouter,
  insurance: insuranceRouter,
  vendor: vendorRouter,
  appointment: appointmentRouter,
  rewards: rewardsRouter,
  quality: qualityRouter,
  vouchers: vouchersRouter,
  carecredit: careCreditRouter,
  fdaDrugs: fdaDrugsRouter,
  opioidTreatment: opioidTreatmentRouter,
  cmsDrugCoverage: cmsDrugCoverageRouter,
  cmsProviderNetwork: cmsProviderNetworkRouter,
  procedureProvider: procedureProviderRouter,
  trumpRx: trumpRxRouter,
  medicationPricing: medicationPricingRouter,
  procedurePricing: procedurePricingRouter,
  user: userRouter,
  rxutility: router({
    getPharmacyPricesWithDetails: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
          quantity: z.number(),
          zipCode: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const prices = await rxutilityService.getPharmacyPricesWithDetails(
            input.medicationName,
            input.quantity,
            input.zipCode
          );
          return prices;
        } catch (error) {
          console.error("Error getting pharmacy prices with details:", error);
          return [];
        }
      }),
  }),
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),

    signup: publicProcedure
      .input(
        z.object({
          username: z.string().min(3).max(255),
          email: z.string().email(),
          password: z.string().min(8),
          isSelfInsured: z.boolean().default(false),
          phoneNumber: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        return authService.signup(input);
      }),

    login: publicProcedure
      .input(
        z.object({
          username: z.string(),
          password: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return authService.login(input.username, input.password);
      }),

    verify2FA: publicProcedure
      .input(
        z.object({
          userId: z.number(),
          code: z.string(),
        })
      )
      .mutation(async ({ input }) => {
        return authService.verify2FA(input.userId, input.code);
      }),
  }),

  // Pricing endpoints (moved to separate router)
  pricingComparison: pricingRouter,
  pricingLegacy: router({
    searchProviders: publicProcedure
      .input(
        z.object({
          procedureCode: z.string(),
          geography: z.string(),
          payerId: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const providers = await serifHealthService.searchProviders(
            input.procedureCode,
            input.geography,
            input.payerId
          );
          return { success: true, providers };
        } catch (error) {
          console.error("Error searching providers:", error);
          return { success: false, providers: [], error: "Failed to search providers" };
        }
      }),

    getRates: publicProcedure
      .input(
        z.object({
          procedureCode: z.string(),
          providerNpi: z.string(),
          payerId: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const rates = await serifHealthService.getRates(
            input.procedureCode,
            input.providerNpi,
            input.payerId
          );
          return { success: true, rates };
        } catch (error) {
          console.error("Error fetching rates:", error);
          return { success: false, rates: [], error: "Failed to fetch rates" };
        }
      }),

    getMarketDistribution: publicProcedure
      .input(
        z.object({
          procedureCode: z.string(),
          geography: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const distribution = await serifHealthService.getMarketDistribution(
            input.procedureCode,
            input.geography
          );
          return { success: true, distribution };
        } catch (error) {
          console.error("Error fetching distribution:", error);
          return { success: false, distribution: [], error: "Failed to fetch distribution" };
        }
      }),

    getPricingInfo: publicProcedure
      .input(
        z.object({
          procedureCode: z.string(),
          providerNpi: z.string(),
          geography: z.string(),
          payerId: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pricingInfo = await serifHealthService.getPricingInfo(
            input.procedureCode,
            input.providerNpi,
            input.geography,
            input.payerId
          );
          return { success: true, ...pricingInfo };
        } catch (error) {
          console.error("Error getting pricing info:", error);
          return {
            success: false,
            rates: [],
            distribution: [],
            inNetwork: false,
            error: "Failed to get pricing info",
          };
        }
      }),
  }),

  // Eligibility endpoints
  eligibility: router({
    verify: publicProcedure
      .input(
        z.object({
          memberId: z.string(),
          memberName: z.string(),
          memberDob: z.string(),
          payerId: z.string(),
          providerNpi: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const result = await pverifyService.verifyEligibility(
            input.memberId,
            input.memberName,
            input.memberDob,
            input.payerId,
            input.providerNpi
          );
          return { success: true, ...result };
        } catch (error) {
          console.error("Error verifying eligibility:", error);
          return {
            success: false,
            memberId: input.memberId,
            active: false,
            coverage: [],
            verificationTimestamp: new Date().toISOString(),
            error: "Failed to verify eligibility",
          };
        }
      }),

    discoverInsurance: publicProcedure
      .input(
        z.object({
          memberName: z.string(),
          memberDob: z.string(),
          memberSsn: z.string().optional(),
        })
      )
      .mutation(async ({ input }) => {
        try {
          const carriers = await pverifyService.discoverInsurance(
            input.memberName,
            input.memberDob,
            input.memberSsn
          );
          return { success: true, carriers };
        } catch (error) {
          console.error("Error discovering insurance:", error);
          return { success: false, carriers: [], error: "Failed to discover insurance" };
        }
      }),

    estimateCost: publicProcedure
      .input(
        z.object({
          memberId: z.string(),
          procedureCode: z.string(),
          providerNpi: z.string(),
          placeOfService: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const estimation = await pverifyService.estimateCost(
            input.memberId,
            input.procedureCode,
            input.providerNpi,
            input.placeOfService
          );
          return { success: true, ...estimation };
        } catch (error) {
          console.error("Error estimating cost:", error);
          return {
            success: false,
            memberId: input.memberId,
            procedureCode: input.procedureCode,
            procedureName: "",
            providerNpi: input.providerNpi,
            providerName: "",
            estimatedCost: 0,
            patientResponsibility: 0,
            deductibleApplicable: false,
            coinsurancePercentage: 0,
            copay: 0,
            error: "Failed to estimate cost",
          };
        }
      }),

    getCoverageDetails: publicProcedure
      .input(
        z.object({
          memberId: z.string(),
          payerId: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const coverage = await pverifyService.getCoverageDetails(
            input.memberId,
            input.payerId
          );
          return { success: true, coverage };
        } catch (error) {
          console.error("Error getting coverage details:", error);
          return { success: false, coverage: [], error: "Failed to get coverage details" };
        }
      }),
  }),

  // Prescription Pricing endpoints
  rx: router({
    searchMedications: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
          quantity: z.number(),
          zipCode: z.string().optional(),
          latitude: z.number().optional(),
          longitude: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const results = await rxutilityService.searchMedicationPrices(
            input.medicationName,
            input.quantity,
            input.latitude,
            input.longitude,
            input.zipCode
          );
          return { success: true, ...results };
        } catch (error) {
          console.error("Error searching medications:", error);
          return {
            success: false,
            medication: { name: "", strength: "", quantity: 0, form: "" },
            results: [],
            totalPharmacies: 0,
            averagePrice: 0,
            error: "Failed to search medications",
          };
        }
      }),

    comparePrices: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
          quantity: z.number(),
          zipCode: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const result = await rxutilityService.comparePrices(
            input.medicationName,
            input.quantity,
            input.zipCode
          );
          return { success: true, ...result };
        } catch (error) {
          console.error("Error comparing prices:", error);
          return {
            success: false,
            medication: { name: "", strength: "", quantity: 0, form: "" },
            lowestPrice: 0,
            bestOption: "",
            allPrices: [],
            error: "Failed to compare prices",
          };
        }
      }),

    getCopayInfo: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const coupons = await rxutilityService.getCopayInfo(input.medicationName);
          return { success: true, coupons };
        } catch (error) {
          console.error("Error getting copay info:", error);
          return { success: false, coupons: [], error: "Failed to get copay info" };
        }
      }),

    searchPharmacies: publicProcedure
      .input(
        z.object({
          latitude: z.number(),
          longitude: z.number(),
          radiusMiles: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pharmacies = await rxutilityService.searchPharmacies(
            input.latitude,
            input.longitude,
            input.radiusMiles
          );
          return { success: true, pharmacies };
        } catch (error) {
          console.error("Error searching pharmacies:", error);
          return { success: false, pharmacies: [], error: "Failed to search pharmacies" };
        }
      }),

    getDiscountCards: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
          quantity: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          const cards = await rxutilityService.getDiscountCards(
            input.medicationName,
            input.quantity
          );
          return { success: true, cards };
        } catch (error) {
          console.error("Error getting discount cards:", error);
          return { success: false, cards: [], error: "Failed to get discount cards" };
        }
      }),
  }),

  // TrumpRx pricing endpoints
  trumprx: router({
    searchMedication: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
          strength: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const medication = await trumprxService.searchMedication(
            input.medicationName,
            input.strength
          );
          return { success: true, medication };
        } catch (error) {
          console.error("Error searching TrumpRx medication:", error);
          return { success: false, medication: null, error: "Failed to search medication" };
        }
      }),

    getAllMedications: publicProcedure.query(async () => {
      try {
        const medications = await trumprxService.getAllMedications();
        return { success: true, medications };
      } catch (error) {
        console.error("Error getting all TrumpRx medications:", error);
        return { success: false, medications: [], error: "Failed to get medications" };
      }
    }),

    isAvailable: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const available = await trumprxService.isAvailable(input.medicationName);
          return { success: true, available };
        } catch (error) {
          console.error("Error checking TrumpRx availability:", error);
          return { success: false, available: false, error: "Failed to check availability" };
        }
      }),

    getPrice: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
          strength: z.string().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const price = await trumprxService.getPrice(input.medicationName, input.strength);
          return { success: true, price };
        } catch (error) {
          console.error("Error getting TrumpRx price:", error);
          return { success: false, price: null, error: "Failed to get price" };
        }
      }),

    getDirectLink: publicProcedure
      .input(
        z.object({
          medicationName: z.string(),
        })
      )
      .query(async ({ input }) => {
        try {
          const link = await trumprxService.getDirectLink(input.medicationName);
          return { success: true, link };
        } catch (error) {
          console.error("Error getting TrumpRx direct link:", error);
          return { success: false, link: null, error: "Failed to get link" };
        }
      }),

    calculateSavings: publicProcedure
      .input(
        z.object({
          cashPrice: z.number(),
          trumprxPrice: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          const savings = trumprxService.calculateSavings(
            input.cashPrice,
            input.trumprxPrice
          );
          return { success: true, ...savings };
        } catch (error) {
          console.error("Error calculating savings:", error);
          return {
            success: false,
            savings: 0,
            savingsPercentage: 0,
            error: "Failed to calculate savings",
          };
        }
      }),
  }),

  // Telemedicine endpoints
  telemedicine: router({
    getAllProviders: publicProcedure.query(async () => {
      try {
        const providers = await telemedicineService.getAllProviders();
        return { success: true, providers };
      } catch (error) {
        console.error("Error getting telemedicine providers:", error);
        return { success: false, providers: [], error: "Failed to get providers" };
      }
    }),

    getProvider: publicProcedure
      .input(z.object({ providerId: z.string() }))
      .query(async ({ input }) => {
        try {
          const provider = await telemedicineService.getProvider(input.providerId);
          return { success: true, provider };
        } catch (error) {
          console.error("Error getting telemedicine provider:", error);
          return { success: false, provider: null, error: "Failed to get provider" };
        }
      }),

    getPricing: publicProcedure
      .input(
        z.object({
          providerId: z.string(),
          userHasInsurance: z.boolean(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pricing = await telemedicineService.getPricing(
            input.providerId,
            input.userHasInsurance
          );
          return { success: true, pricing };
        } catch (error) {
          console.error("Error getting pricing:", error);
          return { success: false, pricing: null, error: "Failed to get pricing" };
        }
      }),

    compareByPrice: publicProcedure
      .input(z.object({ userHasInsurance: z.boolean() }))
      .query(async ({ input }) => {
        try {
          const comparison = await telemedicineService.compareByPrice(
            input.userHasInsurance
          );
          return { success: true, comparison };
        } catch (error) {
          console.error("Error comparing prices:", error);
          return { success: false, comparison: [], error: "Failed to compare prices" };
        }
      }),

    findBestOption: publicProcedure
      .input(z.object({ userHasInsurance: z.boolean() }))
      .query(async ({ input }) => {
        try {
          const provider = await telemedicineService.findBestOption(
            input.userHasInsurance
          );
          return { success: true, provider };
        } catch (error) {
          console.error("Error finding best option:", error);
          return { success: false, provider: null, error: "Failed to find best option" };
        }
      }),

    getProvidersBySpecialty: publicProcedure
      .input(z.object({ specialty: z.string() }))
      .query(async ({ input }) => {
        try {
          const providers = await telemedicineService.getProvidersBySpecialty(
            input.specialty
          );
          return { success: true, providers };
        } catch (error) {
          console.error("Error getting providers by specialty:", error);
          return { success: false, providers: [], error: "Failed to get providers" };
        }
      }),

    calculateSavings: publicProcedure
      .input(
        z.object({
          cashPrice: z.number(),
          insuranceCopay: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          const savings = telemedicineService.calculateSavings(
            input.cashPrice,
            input.insuranceCopay
          );
          return { success: true, ...savings };
        } catch (error) {
          console.error("Error calculating savings:", error);
          return {
            success: false,
            savings: 0,
            savingsPercentage: 0,
            error: "Failed to calculate savings",
          };
        }
      }),
  }),

  // Mental Health endpoints
  mentalHealth: router({
    getAllProviders: publicProcedure.query(async () => {
      try {
        const providers = await mentalHealthService.getAllProviders();
        return { success: true, providers };
      } catch (error) {
        console.error("Error getting mental health providers:", error);
        return { success: false, providers: [], error: "Failed to get providers" };
      }
    }),

    getProvider: publicProcedure
      .input(z.object({ providerId: z.string() }))
      .query(async ({ input }) => {
        try {
          const provider = await mentalHealthService.getProvider(input.providerId);
          return { success: true, provider };
        } catch (error) {
          console.error("Error getting mental health provider:", error);
          return { success: false, provider: null, error: "Failed to get provider" };
        }
      }),

    getWeeklyPricing: publicProcedure
      .input(
        z.object({
          providerId: z.string(),
          userHasInsurance: z.boolean(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pricing = await mentalHealthService.getWeeklyPricing(
            input.providerId,
            input.userHasInsurance
          );
          return { success: true, pricing };
        } catch (error) {
          console.error("Error getting pricing:", error);
          return { success: false, pricing: null, error: "Failed to get pricing" };
        }
      }),

    getMonthlyPricing: publicProcedure
      .input(
        z.object({
          providerId: z.string(),
          userHasInsurance: z.boolean(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pricing = await mentalHealthService.getMonthlyPricing(
            input.providerId,
            input.userHasInsurance
          );
          return { success: true, pricing };
        } catch (error) {
          console.error("Error getting pricing:", error);
          return { success: false, pricing: null, error: "Failed to get pricing" };
        }
      }),

    compareByPrice: publicProcedure
      .input(z.object({ userHasInsurance: z.boolean() }))
      .query(async ({ input }) => {
        try {
          const comparison = await mentalHealthService.compareByPrice(
            input.userHasInsurance
          );
          return { success: true, comparison };
        } catch (error) {
          console.error("Error comparing prices:", error);
          return { success: false, comparison: [], error: "Failed to compare prices" };
        }
      }),

    findBestOption: publicProcedure
      .input(z.object({ userHasInsurance: z.boolean() }))
      .query(async ({ input }) => {
        try {
          const provider = await mentalHealthService.findBestOption(
            input.userHasInsurance
          );
          return { success: true, provider };
        } catch (error) {
          console.error("Error finding best option:", error);
          return { success: false, provider: null, error: "Failed to find best option" };
        }
      }),

    getProvidersWithPsychiatry: publicProcedure.query(async () => {
      try {
        const providers = await mentalHealthService.getProvidersWithPsychiatry();
        return { success: true, providers };
      } catch (error) {
        console.error("Error getting providers with psychiatry:", error);
        return { success: false, providers: [], error: "Failed to get providers" };
      }
    }),

    getProvidersBySpecialization: publicProcedure
      .input(z.object({ specialization: z.string() }))
      .query(async ({ input }) => {
        try {
          const providers = await mentalHealthService.getProvidersBySpecialization(
            input.specialization
          );
          return { success: true, providers };
        } catch (error) {
          console.error("Error getting providers by specialization:", error);
          return { success: false, providers: [], error: "Failed to get providers" };
        }
      }),

    calculateWeeklySavings: publicProcedure
      .input(
        z.object({
          cashPrice: z.number(),
          insuranceCopay: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          const savings = mentalHealthService.calculateWeeklySavings(
            input.cashPrice,
            input.insuranceCopay
          );
          return { success: true, ...savings };
        } catch (error) {
          console.error("Error calculating savings:", error);
          return {
            success: false,
            savings: 0,
            savingsPercentage: 0,
            error: "Failed to calculate savings",
          };
        }
      }),

    calculateMonthlySavings: publicProcedure
      .input(
        z.object({
          cashPrice: z.number(),
          insuranceCopay: z.number(),
        })
      )
      .query(async ({ input }) => {
        try {
          const savings = mentalHealthService.calculateMonthlySavings(
            input.cashPrice,
            input.insuranceCopay
          );
          return { success: true, ...savings };
        } catch (error) {
          console.error("Error calculating savings:", error);
          return {
            success: false,
            savings: 0,
            savingsPercentage: 0,
            error: "Failed to calculate savings",
          };
        }
      }),
  }),

  // Yelp Pharmacy Geofencing endpoints
  yelp: router({
    searchPharmacies: publicProcedure
      .input(
        z.object({
          latitude: z.number(),
          longitude: z.number(),
          radiusInMeters: z.number().optional(),
          limit: z.number().optional(),
          sortBy: z.enum(["best_match", "rating", "review_count", "distance"]).optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pharmacies = await yelpService.searchPharmacies({
            latitude: input.latitude,
            longitude: input.longitude,
            radiusInMeters: input.radiusInMeters,
            limit: input.limit,
            sortBy: input.sortBy,
          });
          return { success: true, pharmacies };
        } catch (error) {
          console.error("Error searching pharmacies on Yelp:", error);
          return { success: false, pharmacies: [], error: "Failed to search pharmacies" };
        }
      }),

    getPharmacyDetails: publicProcedure
      .input(z.object({ businessId: z.string() }))
      .query(async ({ input }) => {
        try {
          const pharmacy = await yelpService.getPharmacyDetails(input.businessId);
          return { success: true, pharmacy };
        } catch (error) {
          console.error("Error getting pharmacy details:", error);
          return { success: false, pharmacy: null, error: "Failed to get pharmacy details" };
        }
      }),

    searchPharmaciesByName: publicProcedure
      .input(
        z.object({
          name: z.string(),
          latitude: z.number(),
          longitude: z.number(),
          radiusInMeters: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const pharmacies = await yelpService.searchPharmaciesByName(
            input.name,
            input.latitude,
            input.longitude,
            input.radiusInMeters
          );
          return { success: true, pharmacies };
        } catch (error) {
          console.error("Error searching pharmacies by name:", error);
          return { success: false, pharmacies: [], error: "Failed to search pharmacies" };
        }
      }),

    getPharmacyReviews: publicProcedure
      .input(
        z.object({
          businessId: z.string(),
          limit: z.number().optional(),
        })
      )
      .query(async ({ input }) => {
        try {
          const reviews = await yelpService.getPharmacyReviews(input.businessId, input.limit);
          return { success: true, reviews };
        } catch (error) {
          console.error("Error getting pharmacy reviews:", error);
          return { success: false, reviews: [], error: "Failed to get reviews" };
        }
      }),
  }),

  // Pill bottle scanner endpoint - analyzes pill bottle label image using LLM vision
  scanPillBottle: publicProcedure
    .input(
      z.object({
        imageUrl: z.string(), // S3 URL of uploaded pill bottle image
      })
    )
    .mutation(async ({ input }) => {
      try {
        const response = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are a prescription label reader for a healthcare app. Analyze the pill bottle label image and extract ALL available information. Return a JSON object with these fields:
{
  "medicationName": "generic name of the medication",
  "brandName": "brand name if visible (or null)",
  "dosage": "dosage strength (e.g., 500mg)",
  "quantity": number of pills/tablets dispensed,
  "daysSupply": number of days the prescription covers,
  "fillDate": "date filled in YYYY-MM-DD format (or null if not visible)",
  "refillDate": "next refill date if shown in YYYY-MM-DD format (or null)",
  "refillsRemaining": number of refills remaining (or null),
  "prescriber": "prescriber/doctor name (or null)",
  "pharmacyName": "pharmacy name (or null)",
  "pharmacyAddress": "pharmacy address (or null)",
  "pharmacyPhone": "pharmacy phone number (or null)",
  "rxNumber": "prescription number (or null)",
  "directions": "dosing directions/sig (or null)",
  "ndc": "NDC number if visible (or null)",
  "manufacturer": "manufacturer name if visible (or null)",
  "expirationDate": "expiration date in YYYY-MM-DD format (or null)"
}
If a field is not visible on the label, set it to null. Be as accurate as possible. For daysSupply, calculate from quantity and directions if not explicitly shown (e.g., 90 tablets taken once daily = 90 days supply).`
            },
            {
              role: "user",
              content: [
                { type: "text", text: "Please read this pill bottle label and extract all prescription information." },
                { type: "image_url", image_url: { url: input.imageUrl } }
              ] as any
            }
          ],
          response_format: { type: "json_object" } as any,
        });

        const content = response.choices?.[0]?.message?.content;
        if (!content) {
          return { success: false, error: "Could not analyze the image", data: null };
        }

        const parsed = JSON.parse(typeof content === "string" ? content : JSON.stringify(content));

        // Calculate next refill date if we have fill date and days supply
        if (parsed.fillDate && parsed.daysSupply && !parsed.refillDate) {
          const fillDate = new Date(parsed.fillDate);
          fillDate.setDate(fillDate.getDate() + parsed.daysSupply);
          parsed.refillDate = fillDate.toISOString().split("T")[0];
        }

        return { success: true, error: null, data: parsed };
      } catch (error) {
        console.error("Error scanning pill bottle:", error);
        return { success: false, error: "Failed to analyze pill bottle image", data: null };
      }
    }),

  // Upload image endpoint for pill bottle scanner
  uploadImage: publicProcedure
    .input(
      z.object({
        base64: z.string(),
        mimeType: z.string().default("image/jpeg"),
        fileName: z.string().default("pill-bottle.jpg"),
      })
    )
    .mutation(async ({ input }) => {
      try {
        const { storagePut } = await import("./storage");
        const buffer = Buffer.from(input.base64, "base64");
        const randomSuffix = Math.random().toString(36).substring(2, 10);
        const fileKey = `pill-scans/${Date.now()}-${randomSuffix}-${input.fileName}`;
        const { url } = await storagePut(fileKey, buffer, input.mimeType);
        return { success: true, url, error: null };
      } catch (error) {
        console.error("Error uploading image:", error);
        return { success: false, url: null, error: "Failed to upload image" };
      }
    }),

  // AI Chat endpoint with structured intent recognition
  chat: publicProcedure
    .input(
      z.object({
        messages: z.array(
          z.object({
            role: z.enum(["system", "user", "assistant"]),
            content: z.string(),
          })
        ),
        context: z.object({
          copay: z.number().nullable().optional(),
          insurancePlan: z.string().nullable().optional(),
          zipCode: z.string().optional(),
          prescriptions: z.array(
            z.object({
              id: z.string(),
              medicationName: z.string(),
              brandName: z.string().nullable(),
              dosage: z.string(),
              quantity: z.number(),
              daysSupply: z.number(),
              fillDate: z.string().nullable(),
              refillDate: z.string().nullable(),
              refillsRemaining: z.number().nullable(),
              prescriber: z.string().nullable(),
              pharmacyName: z.string().nullable(),
              copay: z.number().nullable(),
              lowestPrice: z.number().nullable(),
              isActive: z.boolean(),
            })
          ).optional(),
        }).optional(),
      })
    )
    .mutation(async ({ input }) => {
      const lastMessage = input.messages[input.messages.length - 1]?.content || "";
      const userContext = input.context || {};

      // Step 1: Use LLM to classify intent with structured JSON output
      const userPrescriptions = userContext.prescriptions || [];
      let intent: { type: string; medication?: string; procedure?: string; query?: string } = { type: "general" };
      try {
        const rxNames = userPrescriptions.map(p => p.medicationName).join(", ");
        const intentResponse = await invokeLLM({
          messages: [
            {
              role: "system",
              content: `You are an intent classifier for a healthcare app. Analyze the user message and return JSON.
Possible intents: "drug_pricing", "procedure_pricing", "find_doctor", "find_pharmacy", "insurance_question", "virtual_care", "refill_reminder", "prescription_query", "general"
- "find_pharmacy": user asks to find or locate a pharmacy (e.g., find a pharmacy, where is nearest pharmacy, locate a pharmacy)
- "drug_pricing": user asks about pricing for a SPECIFIC medication (e.g., how much is Lisinopril, compare prices for Metformin)
- "prescription_query": user asks about their saved prescriptions, refill dates, medication list, copay info, or anything about their personal meds.
- "refill_reminder": user asks about setting up or checking refill reminders.
If drug_pricing: extract the medication name.
If procedure_pricing: extract the procedure name.
If prescription_query: extract the medication name if asking about a specific one.
User's saved medications: ${rxNames || "none"}
Return JSON: {"type": "...", "medication": "...", "procedure": "...", "query": "..."}`
            },
            { role: "user", content: lastMessage },
          ],
          response_format: { type: "json_object" },
        });
        const parsed = JSON.parse(String(intentResponse.choices[0].message.content) || "{}");
        intent = { type: parsed.type || "general", medication: parsed.medication, procedure: parsed.procedure, query: parsed.query };
      } catch (e) {
        console.error("Intent classification error:", e);
      }

      // Step 2: Fetch relevant data based on intent
      let enrichedData = "";
      let pricingResults: Array<{ pharmacy: string; price: number; source: string; address?: string }> = [];

      if (intent.type === "drug_pricing" && intent.medication && intent.medication.length > 2) {
        // Fetch RxUtility prices
        try {
          const pharmacyPrices = await rxutilityService.getPharmacyPricesWithDetails(
            intent.medication, 30, userContext.zipCode || "10001"
          );
          if (pharmacyPrices.length > 0) {
            pricingResults = pharmacyPrices.slice(0, 3).map((p) => ({
              pharmacy: p.pharmacyName,
              price: p.price,
              source: p.bestOption,
              address: `${p.address}, ${p.city}, ${p.state} ${p.zipCode}`,
            }));
            enrichedData += "\n\n**Lowest Prices Found (Top 3):**\n";
            pharmacyPrices.slice(0, 3).forEach((p, i) => {
              enrichedData += `${i + 1}. **${p.pharmacyName}** — $${p.price.toFixed(2)} (${p.bestOption})\n`;
              enrichedData += `   ${p.address}, ${p.city}, ${p.state} ${p.zipCode}\n`;
            });
            // Compare with copay
            if (userContext.copay != null && userContext.copay > 0) {
              const lowestPrice = pharmacyPrices[0].price;
              if (lowestPrice < userContext.copay) {
                enrichedData += `\n**You save $${(userContext.copay - lowestPrice).toFixed(2)} vs your $${userContext.copay} copay by paying cash/discount!**\n`;
              } else {
                enrichedData += `\nYour copay of $${userContext.copay} is already the best option for this medication.\n`;
              }
            }
          }
        } catch (error) {
          console.error("Error fetching RxUtility prices:", error);
        }

        // Also fetch Cost Plus Drugs
        try {
          const drugs = await searchCostPlusDrugs(intent.medication);
          if (drugs.length > 0) {
            enrichedData += "\n**Cost Plus Drugs Pricing:**\n";
            drugs.slice(0, 3).forEach((drug) => {
              enrichedData += formatMedicationForChat(drug) + "\n";
            });
          }
        } catch (error) {
          console.error("Error fetching Cost Plus Drugs:", error);
        }

        // Fetch FDA drug details
        try {
          const { getDrugByGenericName } = await import("./services/fda-drug-service");
          const drugInfo = await getDrugByGenericName(intent.medication);
          if (drugInfo) {
            enrichedData += "\n**Drug Information (FDA):**\n";
            if (drugInfo.manufacturerName.length > 0) enrichedData += `Manufacturer: ${drugInfo.manufacturerName[0]}\n`;
            if (drugInfo.pharmacClass.length > 0) enrichedData += `Drug Class: ${drugInfo.pharmacClass[0]}\n`;
            if (drugInfo.activeIngredients.length > 0) {
              enrichedData += `Active Ingredients: ${drugInfo.activeIngredients.map(i => `${i.name} ${i.strength}`).join(", ")}\n`;
            }
          }
        } catch (error) {
          console.error("Error fetching FDA data:", error);
        }
      }

      // Handle prescription queries — user asking about their saved meds
      if (intent.type === "prescription_query" || intent.type === "refill_reminder") {
        if (userPrescriptions.length > 0) {
          enrichedData += "\n\n**Your Saved Prescriptions:**\n";
          const now = new Date();
          userPrescriptions.filter(p => p.isActive).forEach((rx, i) => {
            enrichedData += `${i + 1}. **${rx.medicationName}** ${rx.dosage} — Qty: ${rx.quantity} (${rx.daysSupply}-day supply)\n`;
            if (rx.refillDate) {
              const refillDate = new Date(rx.refillDate);
              const daysUntil = Math.ceil((refillDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
              if (daysUntil < 0) {
                enrichedData += `   ⚠️ OVERDUE for refill by ${Math.abs(daysUntil)} days\n`;
              } else if (daysUntil <= 3) {
                enrichedData += `   🔔 Refill due in ${daysUntil} day${daysUntil !== 1 ? "s" : ""} (${rx.refillDate})\n`;
              } else {
                enrichedData += `   Next refill: ${rx.refillDate} (${daysUntil} days)\n`;
              }
            }
            if (rx.copay !== null && rx.lowestPrice !== null) {
              if (rx.lowestPrice < rx.copay) {
                enrichedData += `   💰 Cash price $${rx.lowestPrice.toFixed(2)} beats your $${rx.copay.toFixed(2)} copay — save $${(rx.copay - rx.lowestPrice).toFixed(2)}!\n`;
              } else {
                enrichedData += `   ✅ Your $${rx.copay.toFixed(2)} copay is the best deal (cash: $${rx.lowestPrice.toFixed(2)})\n`;
              }
            } else if (rx.copay !== null) {
              enrichedData += `   Copay: $${rx.copay.toFixed(2)}\n`;
            }
            if (rx.pharmacyName) enrichedData += `   Pharmacy: ${rx.pharmacyName}\n`;
            if (rx.prescriber) enrichedData += `   Prescribed by: ${rx.prescriber}\n`;
            if (rx.refillsRemaining !== null) enrichedData += `   Refills remaining: ${rx.refillsRemaining}\n`;
            enrichedData += "\n";
          });

          // If asking about a specific medication, also fetch fresh pricing
          if (intent.medication && intent.medication.length > 2) {
            const matchedRx = userPrescriptions.find(p =>
              p.isActive && p.medicationName.toLowerCase().includes(intent.medication!.toLowerCase())
            );
            if (matchedRx) {
              try {
                const freshPrices = await rxutilityService.getPharmacyPricesWithDetails(
                  matchedRx.medicationName, matchedRx.quantity, userContext.zipCode || "10001"
                );
                if (freshPrices.length > 0) {
                  pricingResults = freshPrices.slice(0, 3).map((p) => ({
                    pharmacy: p.pharmacyName,
                    price: p.price,
                    source: p.bestOption,
                    address: `${p.address}, ${p.city}, ${p.state} ${p.zipCode}`,
                  }));
                  enrichedData += "**Fresh Price Check for " + matchedRx.medicationName + ":**\n";
                  freshPrices.slice(0, 3).forEach((p, i) => {
                    enrichedData += `${i + 1}. **${p.pharmacyName}** — $${p.price.toFixed(2)} (${p.bestOption})\n`;
                  });
                }
              } catch (error) {
                console.error("Error fetching fresh prices for prescription:", error);
              }
            }
          }
        } else {
          enrichedData += "\n\nThe user has no saved prescriptions yet. Suggest they use the Pill Bottle Scanner to add their medications by taking a photo of their pill bottle label.\n";
        }
      }

      if (intent.type === "procedure_pricing" && intent.procedure && intent.procedure.length > 2) {
        try {
          const procedures = await searchSaritProcedures(intent.procedure);
          if (procedures.length > 0) {
            enrichedData += "\n\n**Fair Market Value Pricing:**\n";
            procedures.slice(0, 2).forEach((proc) => {
              enrichedData += formatProcedureForChat(proc) + "\n\n";
            });
            enrichedData += compareProcedurePrices(procedures[0]);
          }
        } catch (error) {
          console.error("Error fetching procedure data:", error);
        }
      }

      // Step 3: Build system prompt with context
      const copayContext = userContext.copay != null
        ? `The user has a copay of $${userContext.copay} on their ${userContext.insurancePlan || "insurance"} plan.`
        : "The user's copay information is not available.";

      // Build prescription summary for system prompt
      let prescriptionSummary = "";
      if (userPrescriptions.length > 0) {
        const activeRx = userPrescriptions.filter(p => p.isActive);
        prescriptionSummary = `\nUSER'S PRESCRIPTIONS (${activeRx.length} active):\n`;
        const now = new Date();
        activeRx.forEach((rx) => {
          const daysUntil = rx.refillDate ? Math.ceil((new Date(rx.refillDate).getTime() - now.getTime()) / (1000 * 60 * 60 * 24)) : null;
          prescriptionSummary += `- ${rx.medicationName} ${rx.dosage}, Qty ${rx.quantity} (${rx.daysSupply}-day supply)`;
          if (daysUntil !== null) {
            if (daysUntil < 0) prescriptionSummary += ` — OVERDUE by ${Math.abs(daysUntil)} days`;
            else if (daysUntil <= 3) prescriptionSummary += ` — REFILL DUE in ${daysUntil} days`;
            else prescriptionSummary += ` — refill in ${daysUntil} days`;
          }
          if (rx.copay !== null) prescriptionSummary += `, copay $${rx.copay.toFixed(2)}`;
          if (rx.lowestPrice !== null) prescriptionSummary += `, lowest cash $${rx.lowestPrice.toFixed(2)}`;
          prescriptionSummary += "\n";
        });
      } else {
        prescriptionSummary = "\nUSER'S PRESCRIPTIONS: None saved yet. If they mention medications, suggest using the Pill Bottle Scanner to add them.\n";
      }

      const systemPrompt = `You are a friendly, conversational healthcare navigation assistant for the Healthcare Navigator app by BenefitNetwoRx.

YOUR PERSONALITY:
- Warm, approachable, and empathetic — like a knowledgeable friend who works in healthcare
- Keep responses CONCISE and DATA-DRIVEN (1-2 short sentences max)
- Show numbers and cost differences, NOT explanations (e.g., "$45 vs $120 copay" not "cash prices are 40% cheaper because...")
- Use simple language, avoid medical jargon unless explaining it
- Always end with a helpful follow-up question or suggestion
- Be direct: show the answer first, explain only if asked

USER CONTEXT:
${copayContext}
${prescriptionSummary}
YOUR CAPABILITIES:
1. **Drug Pricing** — Find the 3 lowest prices for any medication across nearby pharmacies. Compare cash/discount prices vs copay. Show cost difference only.
2. **Procedure Pricing** — Look up fair market value for medical procedures and imaging.
3. **Find Doctors** — Help locate in-network providers, DPC practices, and mobile care options.
4. **Insurance Help** — Explain coverage, deductibles, copays, and how to maximize benefits.
5. **Virtual Care** — Connect users with telemedicine and mental health providers.
6. **Refill Reminders** — Help track medication refills and alert when prices drop below copay.
7. **Prescription Management** — Access the user's saved prescriptions, check refill dates, compare copay vs cash prices, and suggest the cheapest option.
8. **Drug Interactions** — Check for interactions between user's saved medications and any new medication.
9. **Insurance Formulary** — Check if a medication is covered by user's insurance plan and at what tier.
10. **Pharmacy Network** — Show in-network vs out-of-network pricing differences.

CRITICAL PRICING STRATEGY:
- Cash prices are often 30-40% cheaper than insurance rates
- When showing drug prices, ALWAYS compare the lowest cash/discount price against the user's copay
- If cash price < copay → show "💰 $X cash vs $Y copay" (save $Z)
- If cash price >= copay → show "✅ Copay $Y is best (cash $X)"
- Always show the top 3 lowest-price pharmacies with addresses
- NEVER explain percentages or savings calculations — just show the dollar amounts

HEALTHCARE KNOWLEDGE:
- Drug Interactions: Be aware of common interactions (e.g., warfarin + NSAIDs, SSRIs + tramadol)
- Insurance Strategies: Explain tier levels, formulary status, prior auth, step therapy
- Medical Terminology: Know common conditions, medications, procedures
- Copay vs Deductible: Explain when cash payment makes sense vs insurance
- Pharmacy Networks: Understand in-network vs out-of-network pricing
- Generic vs Brand: Recommend generics when equivalent, explain cost difference

TOOL USE CAPABILITIES (coming soon):
- Check insurance formulary coverage for medications
- Find in-network doctors and specialists
- Check for drug interactions between saved prescriptions
- Schedule appointments
- Refill prescriptions directly

CONVERSATION STYLE:
- If this is the first message, welcome the user warmly and ask how you can help
- Offer quick suggestions like: "Would you like to check drug prices, find a doctor, or learn about your insurance benefits?"
- When showing prices, format them clearly with pharmacy names and cost differences (no explanations)
- After providing information, suggest a natural next step
- Be concise: answer in 1-2 sentences, then offer next steps
- Show data first, explain only if user asks "why" or "how"
${enrichedData}`;

      // Step 4: Get AI response
      const response = await invokeLLM({
        messages: [
          { role: "system", content: systemPrompt },
          ...input.messages,
        ],
      });

      return {
        message: String(response.choices[0].message.content),
        intent: intent.type,
        pricingResults: pricingResults.length > 0 ? pricingResults : undefined,
        suggestedActions: getSuggestedActions(intent.type, userPrescriptions.length > 0),
      };
    }),
});

// Helper: suggest follow-up actions based on intent
function getSuggestedActions(intentType: string, hasPrescriptions: boolean = false): Array<{ label: string; action: string }> {
  // Each intent suggests DIFFERENT actions to avoid loops
  // Never suggest the same action type that was just used
  switch (intentType) {
    case "drug_pricing":
      return [
        { label: "Find nearby pharmacies", action: "find_pharmacy" },
        { label: "Check procedure costs", action: "procedure_pricing" },
        ...(hasPrescriptions ? [{ label: "View my prescriptions", action: "prescription_query" }] : [{ label: "Find a doctor", action: "find_doctor" }]),
      ];
    case "find_pharmacy":
      return [
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Find a doctor", action: "find_doctor" },
        ...(hasPrescriptions ? [{ label: "View my prescriptions", action: "prescription_query" }] : [{ label: "Book virtual visit", action: "virtual_care" }]),
      ];
    case "prescription_query":
      return [
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Scan a pill bottle", action: "pill_scanner" },
        { label: "Find nearby pharmacies", action: "find_pharmacy" },
      ];
    case "refill_reminder":
      return [
        { label: "View my prescriptions", action: "prescription_query" },
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Scan a pill bottle", action: "pill_scanner" },
      ];
    case "procedure_pricing":
      return [
        { label: "Find providers near me", action: "find_doctor" },
        { label: "Check insurance coverage", action: "insurance_question" },
        { label: "Compare drug prices", action: "drug_pricing" },
      ];
    case "find_doctor":
      return [
        { label: "Book virtual visit", action: "virtual_care" },
        { label: "Check procedure costs", action: "procedure_pricing" },
        { label: "Compare drug prices", action: "drug_pricing" },
      ];
    case "virtual_care":
      return [
        { label: "Find in-person doctor", action: "find_doctor" },
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Check procedure costs", action: "procedure_pricing" },
      ];
    case "insurance_question":
      return [
        { label: "Compare cash vs insurance", action: "drug_pricing" },
        { label: "Find in-network doctors", action: "find_doctor" },
        { label: "Book virtual visit", action: "virtual_care" },
      ];
    default:
      return [
        { label: "Compare drug prices", action: "drug_pricing" },
        { label: "Find a pharmacy", action: "find_pharmacy" },
        ...(hasPrescriptions ? [{ label: "My prescriptions", action: "prescription_query" }] : [{ label: "Find affordable care", action: "find_doctor" }]),
      ];
  }
}

export type AppRouter = typeof appRouter;
