/**
 * Twenty Sixteen keyboard support for image navigation.
 */

document.addEventListener( 'keydown', ( event ) => {
	if ( document.activeElement?.matches( 'textarea, input' ) ) {
		return;
	}

	let selector;
	if ( event.key === 'ArrowLeft' ) {
		selector = '.nav-previous a';
	} else if ( event.key === 'ArrowRight' ) {
		selector = '.nav-next a';
	} else {
		return;
	}

	const url = document.querySelector( selector )?.getAttribute( 'href' );
	if ( url ) {
		window.location.href = url;
	}
} );
