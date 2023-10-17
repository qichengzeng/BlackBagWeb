<template>
	<div class='projectHome'>
		<div class='left_menu'>
			<Menu></Menu>
		</div>
		<div class='right_body'>
			<div class='top_tag'>
				<Tags></Tags>
			</div>
			<div class='bottom_content'>
				<router-view></router-view>
			</div>
		</div>
		
	</div>
</template>

<script>
import Menu from '../components/Menu.vue'
import Tags from '../components/Tags.vue'
export default {
	components:{
		Menu,
		Tags,
	}
}
</script>

<style>
	.projectHome{
		height: 100vh;
		width: 100%;
		display: flex;
	}
	.left_menu{
		height: 100%;
		z-index: 1000;
	}
	.right_body{
		flex: 1;
		height: 100vh;
		background: white;
	}
	.top_tag{
		height: 50px;
		background-color: ghostwhite;
		border-bottom: 1px double #dcdfe6;
		width: 100%;
		
	}
</style>