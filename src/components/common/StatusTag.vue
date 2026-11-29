<template>
  <el-tag :type="tagType" :size="size" :effect="effect">
    <slot>{{ text }}</slot>
  </el-tag>
</template>

<script setup>
import { computed } from 'vue'
import { STATUS_MAP } from '@/utils/constants'

const props = defineProps({
  status: {
    type: [Number, String],
    required: true
  },
  size: {
    type: String,
    default: 'default'
  },
  effect: {
    type: String,
    default: 'light'
  },
  customMap: {
    type: Object,
    default: null
  }
})

const tagType = computed(() => {
  if (props.customMap && props.customMap[props.status]) {
    return props.customMap[props.status].type
  }
  return STATUS_MAP[props.status]?.type || 'info'
})

const text = computed(() => {
  if (props.customMap && props.customMap[props.status]) {
    return props.customMap[props.status].label
  }
  return STATUS_MAP[props.status]?.label || props.status
})
</script>