/* global screenReaderText */
/**
 * Theme navigation and entry layout.
 */

( function() {
	const desktopWidth = 910;
	const masthead = document.querySelector( '#masthead' );
	const menuToggle = masthead?.querySelector( '#menu-toggle' );
	const headerMenu = masthead?.querySelector( '#site-header-menu' );
	const navigation = masthead?.querySelector( '#site-navigation' );
	const socialNavigation = masthead?.querySelector( '#social-navigation' );
	const menuControls = [ menuToggle, navigation, socialNavigation ].filter( Boolean );
	let resizeTimer;

	document.querySelectorAll( '.main-navigation .menu-item-has-children' ).forEach( ( item ) => {
		item.setAttribute( 'aria-haspopup', 'true' );
		const link = item.querySelector( ':scope > a' );
		if ( ! link ) {
			return;
		}

		const button = document.createElement( 'button' );
		const label = document.createElement( 'span' );
		const submenu = link.nextElementSibling;

		button.className = 'dropdown-toggle';
		button.setAttribute( 'aria-expanded', 'false' );
		label.className = 'screen-reader-text';
		label.textContent = screenReaderText.expand;
		button.append( label );
		link.after( button );

		if ( item.classList.contains( 'current-menu-ancestor' ) ) {
			button.classList.add( 'toggled-on' );
			item.querySelector( ':scope > .sub-menu' )?.classList.add( 'toggled-on' );
		}

		button.addEventListener( 'click', ( event ) => {
			event.preventDefault();
			button.classList.toggle( 'toggled-on' );
			if ( submenu?.matches( '.children, .sub-menu' ) ) {
				submenu.classList.toggle( 'toggled-on' );
			}
			const expanded = button.getAttribute( 'aria-expanded' ) === 'false';
			button.setAttribute( 'aria-expanded', String( expanded ) );
			label.textContent = expanded ? screenReaderText.collapse : screenReaderText.expand;
		} );
	} );

	if ( menuToggle ) {
		menuControls.forEach( ( control ) => control.setAttribute( 'aria-expanded', 'false' ) );
		menuToggle.addEventListener( 'click', () => {
			menuToggle.classList.toggle( 'toggled-on' );
			headerMenu?.classList.toggle( 'toggled-on' );
			const expanded = menuToggle.getAttribute( 'aria-expanded' ) === 'false';
			menuControls.forEach( ( control ) => control.setAttribute( 'aria-expanded', String( expanded ) ) );
		} );
	}

	function clearTouchFocus( event ) {
		if ( ! event.target.closest( '.main-navigation li' ) ) {
			document.querySelectorAll( '.main-navigation li.focus' ).forEach( ( item ) => item.classList.remove( 'focus' ) );
		}
	}

	function openTouchSubmenu( event ) {
		const item = event.target.closest( '.menu-item-has-children > a' )?.parentElement;
		if ( ! item || item.classList.contains( 'focus' ) ) {
			return;
		}

		event.preventDefault();
		item.classList.add( 'focus' );
		for ( const sibling of item.parentElement.children ) {
			if ( sibling !== item ) {
				sibling.classList.remove( 'focus' );
			}
		}
	}

	function updateTouchNavigation() {
		if ( window.innerWidth >= desktopWidth ) {
			document.body.addEventListener( 'touchstart', clearTouchFocus, { passive: true } );
			navigation.addEventListener( 'touchstart', openTouchSubmenu, { passive: false } );
		} else {
			navigation.removeEventListener( 'touchstart', openTouchSubmenu );
		}
	}

	if ( navigation?.children.length ) {
		if ( 'ontouchstart' in window ) {
			window.addEventListener( 'resize', updateTouchNavigation );
			updateTouchNavigation();
		}

		const toggleFocus = ( event ) => {
			for ( let item = event.currentTarget.parentElement; item; item = item.parentElement ) {
				if ( item.matches( '.menu-item' ) ) {
					item.classList.toggle( 'focus' );
				}
			}
		};
		navigation.querySelectorAll( 'a' ).forEach( ( link ) => {
			link.addEventListener( 'focus', toggleFocus );
			link.addEventListener( 'blur', toggleFocus );
		} );
	}

	function updateMenuARIA() {
		if ( window.innerWidth >= desktopWidth ) {
			menuControls.forEach( ( control ) => control.removeAttribute( 'aria-expanded' ) );
			menuToggle?.removeAttribute( 'aria-controls' );
			return;
		}

		menuToggle?.setAttribute( 'aria-expanded', String( menuToggle.classList.contains( 'toggled-on' ) ) );
		menuToggle?.setAttribute( 'aria-controls', 'site-navigation social-navigation' );
		const expanded = String( Boolean( headerMenu?.classList.contains( 'toggled-on' ) ) );
		navigation?.setAttribute( 'aria-expanded', expanded );
		socialNavigation?.setAttribute( 'aria-expanded', expanded );
	}

	function updateEntryMeta( selector, imageType ) {
		document.querySelectorAll( selector ).forEach( ( element ) => {
			const footer = element.closest( 'article' )?.querySelector( '.entry-footer' );
			if ( ! footer ) {
				return;
			}
			const figure = element.closest( 'figure' );
			const footerRect = footer.getBoundingClientRect();
			const style = getComputedStyle( footer );
			const footerHeight = footerRect.height - parseFloat( style.paddingTop ) - parseFloat( style.paddingBottom ) -
				parseFloat( style.borderTopWidth ) - parseFloat( style.borderBottomWidth );

			if ( element.getBoundingClientRect().top <= footerRect.top + footerHeight + 28 ) {
				element.classList.remove( 'below-entry-meta' );
				figure?.classList.remove( 'below-entry-meta' );
				return;
			}

			if ( ! imageType ) {
				element.classList.add( 'below-entry-meta' );
				return;
			}

			const source = element.getAttribute( 'src' );
			if ( ! source ) {
				return;
			}
			const image = new Image();
			image.addEventListener( 'load', () => {
				if ( image.naturalWidth < 840 || ( imageType === 'block' && element.hasAttribute( 'width' ) &&
						element.getAttribute( 'width' ) < 840 ) ) {
					return;
				}
				element.classList.add( 'below-entry-meta' );
				if ( figure?.classList.contains( 'wp-caption' ) ) {
					figure.classList.add( 'below-entry-meta' );
					figure.removeAttribute( 'style' );
				}
				const caption = element.nextElementSibling;
				if ( caption?.matches( 'figcaption' ) ) {
					caption.classList.add( 'below-entry-meta' );
				}
			}, { once: true } );
			image.src = source;
		} );
	}

	function updateEntryLayout() {
		if ( document.body.matches( '.page, .search, .single-attachment, .error404' ) ) {
			return;
		}
		updateEntryMeta( '.entry-content img.size-full', 'full' );
		updateEntryMeta( '.entry-content blockquote.alignleft, .entry-content blockquote.alignright' );
		updateEntryMeta( '.entry-content .wp-block-image img', 'block' );
	}

	function initLayout() {
		window.addEventListener( 'resize', () => {
			clearTimeout( resizeTimer );
			resizeTimer = setTimeout( updateEntryLayout, 300 );
			updateMenuARIA();
		} );
		if ( document.readyState === 'complete' ) {
			updateMenuARIA();
		} else {
			window.addEventListener( 'load', updateMenuARIA, { once: true } );
		}
		updateEntryLayout();
	}

	if ( document.readyState === 'loading' ) {
		document.addEventListener( 'DOMContentLoaded', initLayout, { once: true } );
	} else {
		initLayout();
	}
} )();
