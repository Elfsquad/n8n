import type {
	IDataObject,
	IHookFunctions,
	ILoadOptionsFunctions,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
	IWebhookFunctions,
	IWebhookResponseData,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';

import { elfsquadApiRequest } from './GenericFunctions';

export class ElfsquadTrigger implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Elfsquad Trigger',
		name: 'elfsquadTrigger',
		icon: 'file:elfsquad.svg',
		group: ['trigger'],
		version: 1,
		description: 'Starts the workflow when an Elfsquad event occurs',
		defaults: {
			name: 'Elfsquad Trigger',
		},
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'elfsquadOAuth2Api',
				required: true,
			},
		],
		webhooks: [
			{
				name: 'default',
				httpMethod: 'POST',
				responseMode: 'onReceived',
				path: 'webhook',
			},
		],
		properties: [
			{
				displayName: 'Trigger Event',
				name: 'triggerName',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getTriggers',
				},
				required: true,
				default: '',
				description: 'The Elfsquad event that triggers this workflow',
			},
		],
	};

	methods = {
		loadOptions: {
			async getTriggers(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const response = await elfsquadApiRequest.call(this, 'GET', '/data/1/$triggers');
				const triggers = ((response as IDataObject).value ?? response) as Array<{ name: string }>;
				return triggers.map((t) => ({
					name: t.name,
					value: t.name,
				}));
			},
		},
	};

	webhookMethods = {
		default: {
			async checkExists(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				if (webhookData.webhookId) {
					try {
						await elfsquadApiRequest.call(
							this, 'GET', `/api/2/webhooks/${webhookData.webhookId as string}`,
						);
						return true;
					} catch {
						return false;
					}
				}
				return false;
			},

			async create(this: IHookFunctions): Promise<boolean> {
				const triggerName = this.getNodeParameter('triggerName') as string;
				const webhookUrl = this.getNodeWebhookUrl('default');
				const response = await elfsquadApiRequest.call(
					this,
					'POST',
					`/api/2/webhooks/${triggerName}`,
					{ url: webhookUrl } as IDataObject,
				);
				const webhookData = this.getWorkflowStaticData('node');
				webhookData.webhookId = (response as IDataObject).id;
				return true;
			},

			async delete(this: IHookFunctions): Promise<boolean> {
				const webhookData = this.getWorkflowStaticData('node');
				if (webhookData.webhookId) {
					try {
						await elfsquadApiRequest.call(
							this,
							'DELETE',
							`/api/2/webhooks/${webhookData.webhookId as string}`,
						);
					} catch {
						return false;
					}
					delete webhookData.webhookId;
				}
				return true;
			},
		},
	};

	async webhook(this: IWebhookFunctions): Promise<IWebhookResponseData> {
		const bodyData = this.getBodyData();
		return {
			workflowData: [this.helpers.returnJsonArray(bodyData as IDataObject)],
		};
	}
}
