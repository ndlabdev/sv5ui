<script lang="ts" module>
    import type { PopoverProps } from './popover.types.js'

    export type Props = PopoverProps
</script>

<script lang="ts">
    import { Popover } from 'bits-ui'
    import { popoverVariants, popoverDefaults } from './popover.variants.js'
    import { getComponentConfig } from '../../config.js'
    import PortalScope from '../../internal/PortalScope.svelte'
    import { forwardTrigger, wrapperProps } from '../../internal/triggerChild.js'

    const MOVED_ATTRIBUTES = ['aria-haspopup', 'aria-expanded', 'aria-controls'] as const

    const config = getComponentConfig('popover', popoverDefaults)

    let triggerChild: HTMLElement | null = $state(null)

    let {
        ref = $bindable(null),
        open = $bindable(false),
        onOpenChange,
        onOpenChangeComplete,
        side = 'bottom',
        sideOffset = 8,
        align = 'center',
        alignOffset = 0,
        avoidCollisions = true,
        collisionBoundary,
        collisionPadding = 8,
        sticky = 'partial',
        hideWhenDetached = false,
        trapFocus = true,
        preventScroll = false,
        onOpenAutoFocus,
        onCloseAutoFocus,
        onEscapeKeydown,
        onInteractOutside,
        forceMount,
        arrow = false,
        transition = config.defaultVariants.transition ?? true,
        portal = true,
        dismissible = true,
        ui,
        class: className,
        children,
        content: contentSlot,
        ...restProps
    }: Props = $props()

    const variantSlots = $derived(popoverVariants({ transition }))
    const classes = $derived({
        content: variantSlots.content({ class: [config.slots.content, ui?.content] }),
        arrow: variantSlots.arrow({ class: [config.slots.arrow, ui?.arrow] }),
        arrowBorder: variantSlots.arrowBorder({
            class: [config.slots.arrowBorder, ui?.arrowBorder]
        })
    })

    const arrowProps = $derived.by(() => {
        if (typeof arrow === 'object') {
            return { width: 12, height: 6, ...arrow }
        }
        return { width: 12, height: 6 }
    })

    const arrowPaths = $derived.by(() => {
        const { width: w, height: h } = arrowProps
        return {
            fill: `M0 -1H${w}V1H0Z M0 0H${w}L${w / 2} ${h}Z`,
            border: `M0 0L${w / 2} ${h}L${w} 0`
        }
    })

    const dismissBehavior = $derived(dismissible ? ('close' as const) : ('ignore' as const))

    function close() {
        open = false
    }
</script>

{#snippet popoverContentEl()}
    <Popover.Content
        bind:ref
        {side}
        {sideOffset}
        {align}
        {alignOffset}
        {avoidCollisions}
        {collisionBoundary}
        {collisionPadding}
        {sticky}
        {hideWhenDetached}
        {trapFocus}
        {preventScroll}
        escapeKeydownBehavior={dismissBehavior}
        interactOutsideBehavior={dismissBehavior}
        {onOpenAutoFocus}
        {onCloseAutoFocus}
        {onEscapeKeydown}
        {onInteractOutside}
        {forceMount}
        class={[classes.content, !children ? className : undefined]}
        {...restProps}
    >
        {#if contentSlot}
            {@render contentSlot({ open, close })}
        {/if}

        {#if arrow}
            <Popover.Arrow
                width={arrowProps.width}
                height={arrowProps.height}
                class={classes.arrow}
            >
                <svg
                    width={arrowProps.width}
                    height={arrowProps.height}
                    viewBox="0 0 {arrowProps.width} {arrowProps.height}"
                    class="block overflow-visible"
                    aria-hidden="true"
                    data-arrow=""
                >
                    <path d={arrowPaths.fill} fill="currentColor" stroke="none" />
                    <path
                        d={arrowPaths.border}
                        fill="none"
                        stroke-width="1"
                        stroke-linejoin="round"
                        vector-effect="non-scaling-stroke"
                        class={classes.arrowBorder}
                    />
                </svg>
            </Popover.Arrow>
        {/if}
    </Popover.Content>
{/snippet}

<Popover.Root bind:open {onOpenChange} {onOpenChangeComplete}>
    {#if children}
        <Popover.Trigger>
            {#snippet child({ props })}
                <span
                    {...wrapperProps(props, MOVED_ATTRIBUTES, triggerChild !== null)}
                    class={[className]}
                    {@attach forwardTrigger(
                        props,
                        MOVED_ATTRIBUTES,
                        [],
                        (child) => (triggerChild = child)
                    )}
                >
                    {@render children({ open })}
                </span>
            {/snippet}
        </Popover.Trigger>
    {/if}

    {#if portal}
        <Popover.Portal>
            {@render popoverContentEl()}
        </Popover.Portal>
    {:else}
        <PortalScope active={open || !!ref}>{@render popoverContentEl()}</PortalScope>
    {/if}
</Popover.Root>
