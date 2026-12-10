import { MongoError } from "mongodb";
import { z } from "zod";
import ERROR_CODES from "../constants/errorCodes.js";
import { logger } from "./logger.js";

const errorHandler = (err, req, res, _next) => {
	(req.log || logger).error(
		{ url: req.originalUrl, method: req.method, err: err },
		`Error with the request.`,
	);

	if (err instanceof MongoError) {
		if (err.code === 11000) {
			return res.status(409).json({
				status: "error",
				message: "Resource already exists",
				code: ERROR_CODES.RESOURCE_TAKEN,
			});
		}

		return res.status(503).json({
			status: "error",
			message: "database error",
			code: ERROR_CODES.DATABASE_ERROR,
		});
	}

	if (err instanceof z.ZodError)
		return res.status(400).json({
			status: "error",
			message: `Validation error has occurred`,
			issues: z.prettifyError(err),
			code: ERROR_CODES.VALIDATION_ERROR,
		});

	return res.status(500).json({
		status: "error",
		message: `Internal server error`,
		code: ERROR_CODES.SERVER_ERROR,
	});
};

export default errorHandler;
