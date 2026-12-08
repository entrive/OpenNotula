import {
	createInitialIntegrations,
	type IntegrationRecord,
} from "./integration-registry";

export class NotAvailableInPreviewError extends Error {
	constructor(message = "Integrations are not available in this preview.") {
		super(message);
		this.name = "NotAvailableInPreviewError";
	}
}

export interface IntegrationConnector {
	list(): Promise<IntegrationRecord[]>;
	connect(id: string): Promise<void>;
	disconnect(id: string): Promise<void>;
}

const PREVIEW_ACTION_DELAY_MS = 180;

export const previewIntegrationConnector: IntegrationConnector = {
	async list() {
		return createInitialIntegrations();
	},
	async connect(_id: string) {
		await new Promise((resolve) =>
			setTimeout(resolve, PREVIEW_ACTION_DELAY_MS),
		);
		throw new NotAvailableInPreviewError();
	},
	async disconnect(_id: string) {
		await new Promise((resolve) =>
			setTimeout(resolve, PREVIEW_ACTION_DELAY_MS),
		);
		throw new NotAvailableInPreviewError();
	},
};
