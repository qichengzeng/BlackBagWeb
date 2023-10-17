<template>
	<div>
		<BodyEdit lang='python' v-model='value'></BodyEdit>
	</div>
</template>

<script>
import BodyEdit from '../components/BodyEdit.vue'

export default{
	data() {
		return {
			value: '{"name": 1}',
			lang: 'python'
		}
	},
	components: {
		BodyEdit
	},
}
</script>

<style>
</style>
