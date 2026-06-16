import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import customersRouter from "./customers";
import measurementsRouter from "./measurements";
import designsRouter from "./designs";
import ordersRouter from "./orders";
import dashboardRouter from "./dashboard";
import uploadsRouter from "./uploads";

const router: IRouter = Router();

router.use(healthRouter);
router.use(authRouter);
router.use(customersRouter);
router.use(measurementsRouter);
router.use(designsRouter);
router.use(ordersRouter);
router.use(dashboardRouter);
router.use(uploadsRouter);

export default router;
