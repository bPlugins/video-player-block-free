// The product API (api.bplugins.com) sends feature names as HTML, for example
// "Wistia &amp; Local Videos". The sale page prints them as plain text, so the
// "&amp;" would show. Decode the feature titles in that one response before the
// page reads it. Nothing else is changed.
const API = 'https://api.bplugins.com/wp-json/bpl/v1/products/';

const decode = (text) => {
	const el = document.createElement('textarea');
	el.innerHTML = text;
	return el.value;
};

const nativeFetch = window.fetch;

if (nativeFetch && !nativeFetch.bplEntityFix) {
	const patched = (input, init) => {
		const url = 'string' === typeof input ? input : input?.url || '';
		const request = nativeFetch.call(window, input, init);

		if (!url.startsWith(API)) {
			return request;
		}

		return request.then((res) =>
			res
				.clone()
				.json()
				.then((data) => {
					(data?.plans || []).forEach((plan) =>
						(plan?.features || []).forEach((feature) => {
							if ('string' === typeof feature?.title) {
								feature.title = decode(feature.title);
							}
						})
					);

					return new Response(JSON.stringify(data), {
						status: res.status,
						statusText: res.statusText,
						headers: res.headers,
					});
				})
				.catch(() => res)
		);
	};
	patched.bplEntityFix = true;
	window.fetch = patched;
}
