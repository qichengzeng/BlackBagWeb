<template>
	<div>
		<div class='tag'>
			<span v-for="tag in tags" class='titleTag'>
				<el-tag v-if="$route.path==='/project/index' && tag.path ==='/project/index'" :key="tag.name" class="mx-1" effect="dark" size="large" round type="" @click="toJump(tag)" @close='toClose(tag)'>
					{{ tag.name }}
				</el-tag>
				<el-tag v-else-if='$route.path === tag.path' :key="tag.name" class="mx-1" effect="dark" closable size="large" round type="" @click="toJump(tag)" @close='toClose(tag)'>
					{{ tag.name }}
				</el-tag>
				<el-tag v-else :key="tag.name" class="mx-1" effect="light" closable size="large" round type="" @click="toJump(tag)" @close='toClose(tag)'>
					{{ tag.name }}
				</el-tag>
			</span>
			<span class='closeTags'>
				<el-tag v-if='tags.length >= 2' effect="light" size="large" round type="" @click="clearTag">
					关闭所有标签
				</el-tag>
			</span>
		</div>
		<div class='env'>
			 <el-select v-model="value" class="m-2" placeholder="请选择环境">
			    <el-option
			      v-for="item in options"
			      :key="item.value"
			      :label="item.label"
			      :value="item.value"
			    />
			  </el-select>
		</div>
	</div>
	
	
</template>

<script>
import {mapState, mapActions} from 'vuex'

export default {
	created(){
		console.log(this.tags, 444)
	},
	computed:{
		...mapState(['tags'])
		
	},
	data() {
		return {
		}
	},
	methods: {
		toJump(tag) {
			this.$router.push({path: tag.path})
			console.log(this.tags, 666)
		},
		toClose(tag){
			this.$store.commit('delTags', tag)
			if (this.tags.length != 0 ){
				if (this.$route.path === tag.path){
					this.$router.push({path: this.tags[this.tags.length - 1].path})
				}
			}else{
				this.$router.push({name: 'index'})
				this.$store.commit('addTags', {path: '/project/index', name: '项目首页'})
			}
		},
		clearTag(){
			this.$store.commit('clearTags')
			this.$router.push({name: 'index'})
			this.$store.commit('addTags', {path: '/project/index', name: '项目首页'})
		}
	},
}
</script>

<style scoped>
	.tag{
		padding: 9px 7px;
		box-sizing: border-box;
		border-right: 2px solid  white;
		width: 1200px;
	}
	.titleTag{
		float: left;
	}
	.tag .el-tag--large.is-closable{
		margin-right: 7px;
	}
	/* .tag .el-tag.el-tag--info{
		color: white;
	}
	.tag .el-tag.el-tag--info:hover{
		color: yellow;
	}
	.tag .el-tag .el-tag__close{
		color: white;
	} */
	.tag span:hover{
		cursor: pointer;
	}
	.tag .closeTags{
		float: left
	}
	.env {
		position: relative;
		top: -9px;
		margin-right: 20px;
		float: right;
		box-sizing: border-box;

	}
</style>