/* Geodesign UX Card Game block: shows the game (rendered by the [geodesign_ux] shortcode on the server). */
( function ( blocks, element, ServerSideRender, blockEditor ) {
	var el = element.createElement;
	blocks.registerBlockType( 'geodesign-ux/game', {
		apiVersion: 2,
		title: 'Geodesign UX Card Game',
		description: 'The Geodesign UX: Processes for Climate Futuring card game.',
		icon: 'grid-view',
		category: 'embed',
		keywords: [ 'geodesign', 'card game', 'workshop' ],
		supports: { html: false, align: [ 'wide', 'full' ] },
		edit: function () {
			var props = blockEditor.useBlockProps ? blockEditor.useBlockProps() : {};
			return el( 'div', props, el( ServerSideRender, { block: 'geodesign-ux/game' } ) );
		},
		save: function () {
			return null;
		}
	} );
} )( window.wp.blocks, window.wp.element, window.wp.serverSideRender, window.wp.blockEditor );
