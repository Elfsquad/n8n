import type { ICredentialType, INodeProperties, Icon } from 'n8n-workflow';

export class ElfsquadOAuth2Api implements ICredentialType {
	name = 'elfsquadOAuth2Api';
	extends = ['oAuth2Api'];
	displayName = 'Elfsquad OAuth2 API';
	documentationUrl = 'https://docs.elfsquad.io';
	icon: Icon = 'file:../icons/elfsquad.svg';

	properties: INodeProperties[] = [
		{
			displayName: 'Grant Type',
			name: 'grantType',
			type: 'hidden',
			default: 'authorizationCode',
		},
		{
			displayName: 'Authorization URL',
			name: 'authUrl',
			type: 'hidden',
			default: 'https://login.elfsquad.io/connect/authorize',
		},
		{
			displayName: 'Access Token URL',
			name: 'accessTokenUrl',
			type: 'hidden',
			default: 'https://login.elfsquad.io/connect/token',
		},
		{
			displayName: 'Scope',
			name: 'scope',
			type: 'hidden',
			default: 'profile openid Elfskot.Api offline_access',
		},
		{
			displayName: 'Auth URI Query Parameters',
			name: 'authQueryParameters',
			type: 'hidden',
			default: '',
		},
		{
			displayName: 'Authentication',
			name: 'authentication',
			type: 'hidden',
			default: 'header',
		},
	];
}
