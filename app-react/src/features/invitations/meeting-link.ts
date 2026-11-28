import { z } from "zod";

export const meetingLink = z
	.string()
	.trim()
	.pipe(z.url({ protocol: /^https$/ }));
