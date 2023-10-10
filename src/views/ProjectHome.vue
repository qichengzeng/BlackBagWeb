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
		display: flex;
		
	}
	.left_menu{
		/* min-width: 163px; */
		height: 100vh;
/* 		margin-right: 3px;
 */	}
	.right_body{
		flex: 1;
		height: 100vh;
		/* width: calc(100vh - 200px); */
		background: ghostwhite;
	}
	.top_tag{
		height: 50px;
		background-color: ghostwhite;
		border-bottom: 1px solid white;
		width: 100%;
		
	}
</style>