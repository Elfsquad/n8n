import type {
	IExecuteFunctions,
	IHookFunctions,
	ILoadOptionsFunctions,
	IWebhookFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	IDataObject,
} from 'n8n-workflow';

const BASE_URL = 'https://api.elfsquad.io';

export async function elfsquadApiRequest(
	this: IExecuteFunctions | IHookFunctions | ILoadOptionsFunctions | IWebhookFunctions,
	method: IHttpRequestMethods,
	endpoint: string,
	body: IDataObject = {},
	qs: IDataObject = {},
): Promise<IDataObject> {
	const options: IHttpRequestOptions = {
		method,
		url: `${BASE_URL}${endpoint}`,
		headers: {
			'Content-Type': 'application/json',
			Accept: 'application/json',
		},
		qs,
		body,
		json: true,
	};

	if (method === 'GET' || method === 'DELETE') {
		delete options.body;
	}

	return this.helpers.httpRequestWithAuthentication.call(
		this,
		'elfsquadOAuth2Api',
		options,
	) as Promise<IDataObject>;
}
