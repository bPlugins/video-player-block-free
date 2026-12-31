/**
 * Writes public/js/plyr.js and public/css/plyr.css from the published Plyr
 * package, with this plugin's changes on top:
 *
 *   npm install --no-save plyr@3.8.5
 *   node scripts/patch-plyr.js
 *
 * The changes are the find/replace pairs below. Names such as Se and v are the
 * ones in Plyr's own minified file.
 */
const fs = require( 'fs' );
const path = require( 'path' );

const root = path.join( __dirname, '..' );
const dist = path.join( root, 'node_modules/plyr/dist' );

const files = [
	{
		from: 'plyr.min.js',
		to: 'public/js/plyr.js',
		changes: [
			// src/js/plugins/vimeo.js, "cuechange": caption text as plain text.
			// Plyr took the text out of the markup and then printed it as HTML.
			[
				'function(e){const t=document.createDocumentFragment(),i=document.createElement("div");return t.appendChild(i),i.innerHTML=e,t.firstChild.textContent}(e.text)',
				'function(e){const t=document.createElement("div");return t.textContent=(new DOMParser).parseFromString(String(e),"text/html").body.textContent,t.innerHTML}(e.text)',
			],
			// src/js/captions.js, getLabel(): the menu prints a track's name as HTML,
			// and for Vimeo that name comes from outside.
			[
				'v.track(t)?v.empty(t.label)?v.empty(t.language)?me.get("enabled",this.config):e.language.toUpperCase():t.label:me.get("disabled",this.config)',
				'v.track(t)?v.empty(t.label)?v.empty(t.language)?me.get("enabled",this.config):vpbpText(t.language.toUpperCase()):vpbpText(t.label):me.get("disabled",this.config)',
			],
			// Used by the change above.
			[
				/^/,
				'function vpbpText(t){const e=document.createElement("div");return e.textContent=String(t),e.innerHTML}',
			],
			// A second name for this copy: window.Plyr can be another plugin's Plyr, without the changes above.
			[ /JSON\.parse\(JSON\.stringify\(Je\)\)\),et\}\);/, 'JSON.parse(JSON.stringify(Je))),window.vpbpPlyr=et});' ],
			// window.Plyr stays another plugin's Plyr when that one loaded first.
			[
				'(e="undefined"!=typeof globalThis?globalThis:e||self).Plyr=t()',
				'(e="undefined"!=typeof globalThis?globalThis:e||self,t=t(),e.Plyr||(e.Plyr=t))',
			],
			// The source map is not shipped.
			[ '\n//# sourceMappingURL=plyr.min.js.map', '' ],
		],
	},
	{
		from: 'plyr.css',
		to: 'public/css/plyr.css',
		changes: [
			// The page-covering style only inside this plugin's player.
			[ '}.plyr--fullscreen-fallback{position:fixed', '}[vpbp-full] .plyr--fullscreen-fallback{position:fixed' ],
		],
	},
];

files.forEach( ( { from, to, changes } ) => {
	let text = fs.readFileSync( path.join( dist, from ), 'utf8' );
	changes.forEach( ( [ find, replace ] ) => {
		if ( text.search( find ) < 0 && ! text.includes( find ) ) {
			throw new Error( `${ from }: text to change not found: ${ find }` );
		}
		text = text.replace( find, () => replace );
	} );
	fs.writeFileSync( path.join( root, to ), text );
} );
