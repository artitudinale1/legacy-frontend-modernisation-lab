# Twenty Sixteen modernised arm

This copy of Twenty Sixteen ports the public navigation, entry layout, and image keyboard scripts to native JavaScript. WordPress still mounts it as `twentysixteen`. The Customizer's preview script retains its original dependencies, and WordPress can still enqueue jQuery for MediaElement, core, or plugins.

Select this arm for the isolated test environment with `THEME_ARM=twentysixteen-modernised bash scripts/functional-env.sh up`. Run the existing test commands against that stack, setting the same `THEME_ARM` for the functional suite.
