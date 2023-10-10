<template>
	<div><h1>{{ inner_interfaces }}</h1></div>
	<div><h1>{{ out_interfaces }}</h1></div>
	
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'

export default{
	computed:{
		...mapState(['interfaces']),
		...mapGetters(['inner_interfaces', 'out_interfaces'])
	},
	methods:{
		...mapActions(['getAllInterfaces'])
	},
	created() {
		this.getAllInterfaces()
	}
}
</script>

<style>
</style>
