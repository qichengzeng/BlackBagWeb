<template>
	<div>
		<BodyEdit :lang='lang' v-model='value'></BodyEdit>
	</div>
</template>

<script>
import BodyEdit from '../components/BodyEdit.vue'

export default{
	data() {
		return {
			value: '{"name": 1}',
			lang: 'json'
		}
	},
	components: {
		BodyEdit
	},
}
</script>

<style>
</style>
