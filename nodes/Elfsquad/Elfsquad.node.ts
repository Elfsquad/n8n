import type {
	IDataObject,
	IExecuteFunctions,
	ILoadOptionsFunctions,
	INodeExecutionData,
	INodePropertyOptions,
	INodeType,
	INodeTypeDescription,
} from 'n8n-workflow';
import { NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

import { elfsquadApiRequest } from './GenericFunctions';

export class Elfsquad implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Elfsquad',
		name: 'elfsquad',
		icon: 'file:elfsquad.svg',
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + ": " + $parameter["resource"]}}',
		description: 'Interact with the Elfsquad Data API',
		defaults: {
			name: 'Elfsquad',
		},
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'elfsquadOAuth2Api',
				required: true,
			},
		],
		properties: [
			// ------ Resource ------
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Entity', value: 'entity' },
					{ name: 'Function', value: 'function' },
				],
				default: 'entity',
			},

			// ------ Entity Operations ------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: { resource: ['entity'] },
				},
				options: [
					{ name: 'Create', value: 'create', action: 'Create an entity', description: 'Create a new entity' },
					{ name: 'Delete', value: 'delete', action: 'Delete an entity', description: 'Delete an entity' },
					{ name: 'Get', value: 'get', action: 'Get an entity', description: 'Get an entity by ID' },
					{ name: 'Get Many', value: 'getMany', action: 'Get many entities', description: 'Get a collection of entities' },
					{ name: 'Update', value: 'update', action: 'Update an entity', description: 'Update an entity' },
				],
				default: 'getMany',
			},

			// ------ Function Operations ------
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: {
					show: { resource: ['function'] },
				},
				options: [
					{ name: 'Invoke', value: 'invoke', action: 'Invoke a function', description: 'Invoke a function' },
				],
				default: 'invoke',
			},

			// ------ Entity Name ------
			{
				displayName: 'Entity Name',
				name: 'entityName',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getEntityNames',
				},
				required: true,
				displayOptions: {
					show: { resource: ['entity'] },
				},
				default: '',
				description: 'The entity type to operate on',
			},

			// ------ Entity ID ------
			{
				displayName: 'Entity ID',
				name: 'entityId',
				type: 'string',
				required: true,
				displayOptions: {
					show: {
						resource: ['entity'],
						operation: ['get', 'update', 'delete'],
					},
				},
				default: '',
				description: 'The unique identifier of the entity',
			},

			// ------ OData Query Parameters (Get Many) ------
			{
				displayName: 'OData Options',
				name: 'odataOptions',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						resource: ['entity'],
						operation: ['getMany'],
					},
				},
				options: [
					{
						displayName: '$top',
						name: '$top',
						type: 'number',
						default: 0,
						description: 'Maximum number of results to return',
						typeOptions: { minValue: 0 },
					},
					{
						displayName: '$skip',
						name: '$skip',
						type: 'number',
						default: 0,
						description: 'Number of results to skip',
						typeOptions: { minValue: 0 },
					},
					{
						displayName: '$orderby',
						name: '$orderby',
						type: 'string',
						default: '',
						description: 'Order results by a field (e.g. "name asc")',
					},
					{
						displayName: '$filter',
						name: '$filter',
						type: 'string',
						default: '',
						description: 'OData filter expression (e.g. "status eq \'Active\'")',
					},
					{
						displayName: '$select',
						name: '$select',
						type: 'string',
						default: '',
						description: 'Comma-separated list of fields to return',
					},
					{
						displayName: '$expand',
						name: '$expand',
						type: 'string',
						default: '',
						description: 'Related entities to include in the response',
					},
					{
						displayName: '$count',
						name: '$count',
						type: 'boolean',
						default: false,
						description: 'Whether to include the total count of matching entities',
					},
				],
			},

			// ------ Function Path ------
			{
				displayName: 'Function',
				name: 'functionPath',
				type: 'options',
				typeOptions: {
					loadOptionsMethod: 'getFunctions',
				},
				required: true,
				displayOptions: {
					show: { resource: ['function'] },
				},
				default: '',
				description: 'The function to invoke',
			},

			// ------ Body (Create / Update / Invoke) ------
			{
				displayName: 'Body',
				name: 'body',
				type: 'json',
				displayOptions: {
					show: {
						operation: ['create', 'update', 'invoke'],
					},
				},
				default: '{}',
				description: 'JSON body to send with the request',
			},
		],
	};

	methods = {
		loadOptions: {
			async getEntityNames(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const response = await elfsquadApiRequest.call(this, 'GET', '/data/1');
				const schemas = ((response as IDataObject).value ?? response) as Array<{ name: string }>;
				return schemas.map((s) => ({
					name: s.name,
					value: s.name,
				}));
			},

			async getFunctions(this: ILoadOptionsFunctions): Promise<INodePropertyOptions[]> {
				const response = await elfsquadApiRequest.call(this, 'GET', '/data/1/$functions');
				const functions = ((response as IDataObject).value ?? response) as Array<{ name: string; path: string }>;
				return functions.map((f) => ({
					name: f.name,
					value: f.path,
				}));
			},
		},
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		const resource = this.getNodeParameter('resource', 0) as string;
		const operation = this.getNodeParameter('operation', 0) as string;

		for (let i = 0; i < items.length; i++) {
			try {
				if (resource === 'entity') {
					const entityName = this.getNodeParameter('entityName', i) as string;

					if (operation === 'getMany') {
						const odataOptions = this.getNodeParameter('odataOptions', i, {}) as IDataObject;
						const qs: IDataObject = {};

						for (const [key, value] of Object.entries(odataOptions)) {
							if (value !== '' && value !== 0 && value !== false) {
								qs[key] = value;
							}
						}

						const response = await elfsquadApiRequest.call(
							this, 'GET', `/data/1/${entityName}`, {}, qs,
						);

						const values = (response as IDataObject).value as IDataObject[] ?? [response];
						for (const item of values) {
							returnData.push({ json: item });
						}

					} else if (operation === 'get') {
						const id = this.getNodeParameter('entityId', i) as string;
						const response = await elfsquadApiRequest.call(
							this, 'GET', `/data/1/${entityName}(${id})`,
						);
						returnData.push({ json: response });

					} else if (operation === 'create') {
						const body = JSON.parse(this.getNodeParameter('body', i) as string) as IDataObject;
						const response = await elfsquadApiRequest.call(
							this, 'POST', `/data/1/${entityName}`, body,
						);
						returnData.push({ json: response });

					} else if (operation === 'update') {
						const id = this.getNodeParameter('entityId', i) as string;
						const body = JSON.parse(this.getNodeParameter('body', i) as string) as IDataObject;
						const response = await elfsquadApiRequest.call(
							this, 'PUT', `/data/1/${entityName}(${id})`, body,
						);
						returnData.push({ json: response });

					} else if (operation === 'delete') {
						const id = this.getNodeParameter('entityId', i) as string;
						await elfsquadApiRequest.call(
							this, 'DELETE', `/data/1/${entityName}(${id})`,
						);
						returnData.push({ json: { success: true } });
					}

				} else if (resource === 'function') {
					const functionPath = this.getNodeParameter('functionPath', i) as string;
					const body = JSON.parse(this.getNodeParameter('body', i, '{}') as string) as IDataObject;
					const response = await elfsquadApiRequest.call(
						this, 'PUT', `/${functionPath}`, body,
					);
					returnData.push({ json: response });
				}

			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: (error as Error).message },
						pairedItem: { item: i },
					});
				} else {
					throw new NodeOperationError(this.getNode(), error as Error, { itemIndex: i });
				}
			}
		}

		return [returnData];
	}
}
