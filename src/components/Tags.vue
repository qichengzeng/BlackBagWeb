<template>
	<div class='header'>
		<span v-for="tag in tags" class='titleTag'>
			<el-tag v-if="$route.path==='/project/index' && tag.path ==='/project/index'" :key="tag.name" class="mx-1" effect="dark" size="large" round type="" @click="toJump(tag)" @close='toClose(tag)'>
				{{ tag.name }}
			</el-tag>
			<el-tag v-else-if='$route.path.includes(tag.path)' :key="tag.name" class="mx-1" effect="dark" closable size="large" round type="" @click="toJump(tag)" @close='toClose(tag)'>
				{{ tag.name }}
			</el-tag>
			<el-tag v-else :key="tag.name" class="mx-1" effect="light" closable size="large" round type="" @click="toJump(tag)" @close='toClose(tag)'>
				{{ tag.name }}
			</el-tag>
		</span>
		<span class='titleTag'>
			<el-tag v-if='tags.length >= 2' effect="light" size="large" round type="" @click="clearTag">
				关闭所有标签
			</el-tag>
		</span>
		
		<el-select v-model="value" class="env" placeholder="请选择环境">
			<el-option
			  v-for="item in env_list.results"
			  :key="item.id"
			  :label="item.name"
			  :value="item.id"
			/>
		</el-select>
		<el-icon class='full' size='28' color="#409eff" @click="fullScreen"><FullScreen /></el-icon>
		<el-dropdown @command="handleCommand" class='header_user' >
			  <span style="color: #409eff; line-height: 32px;">{{ user_name }}
				  <el-icon class="el-icon--right">
				    <arrow-down />
				  </el-icon>
				  <!-- <el-avatar :size="32" icon="UserFilled" style="background-color: #409eff;"></el-avatar> -->
			  </span>
		      <template #dropdown>
		        <el-dropdown-menu>
		          <el-dropdown-item command="1">选择项目</el-dropdown-item>
				  <el-dropdown-item command="2" divided>修改密码</el-dropdown-item>
		          <el-dropdown-item command="2" divided>退出登录</el-dropdown-item>
		        </el-dropdown-menu>
		      </template>
		</el-dropdown>
	</div>
</template>

<script>
import {mapState, mapActions} from 'vuex'

export default {
	data() {
		return {
			env_list: [],
			value: '',
		}
	},
	created(){
		this.getEnvs()
		console.log(this.env_list, 'env-list')
	},
	computed:{
		...mapState(['tags', 'user_name', 'projectInfo'])
	},
	methods: {
		play_menu(){
			document.getElementById('home_menu').style='display:block;'
		},
		display_menu(){
			document.getElementById('home_menu').style='display:none;'
		},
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
		},
		toProjects(){
			this.$router.push({name: 'projects'})
		},
		exitLogin(){
			this.$router.push({name: 'login'})
		},
		fullScreen(){
			let full = document.fullscreenElement  
			       if(!full){
			            document.documentElement.requestFullscreen()
			        }else{
			            document.exitFullscreen()        
			        }
		},
		async getEnvs(){
			const response = await this.$api.getEnvs({project: this.projectInfo.id})
			if (response.status === 200){
				this.env_list = {...response.data}
			}
		},
		handleCommand(command){
			if (command === '1'){
				this.toProjects()
			}else if(command === '2'){
				this.exitLogin()
			}
		}
	},
}
</script>

<style scoped>
	.header{
		position: fixed;
		width: 100%;
		min-width: 1200px;
		border-bottom: 1px solid rgb(204, 204, 204);
		background-color: white;
		padding: 9px 7px;
		box-sizing: border-box;
		overflow-x: initial;
	}
	.header .el-tag--large.is-closable{
		margin-right: 7px;
	}
	.header span:hover{
		cursor: pointer;
	}
	.header .header_user{
		position: absolute;
		right: 250px;

	}
	.header .full{
		position: absolute;
		right: 330px;
		top: 11px;
	}
	.header .env{
		position: absolute;
		right: 370px;
	}
	.header .header_user:hover {
	  cursor: pointer;
	}
	.header_user span{
		outline: none;
	}

</style>