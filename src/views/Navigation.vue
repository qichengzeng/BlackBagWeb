<template>
	<div class='project'>
		<div class="project_fixed_top">
			<div class='context_top'>
				<div class='logo'>
					<img src="../assets/images/logo_B.png">
					<label><i>测试平台</i></label>
				</div>
				<div class="serach">
					<el-input v-model="search.key" placeholder="请输入导航名称" class="input-with-select" clearable>
						<template #prefix>
							<el-icon class="el-input__icon"><search /></el-icon>
						</template>
						<template #prepend>
							<el-select v-model="search.id" style="width: 150px; color: black;" @change="changePlaceholder" clearable multiple collapse-tags collapse-tags-tooltip placeholder="请选择分组">
								<el-option v-for='group_obj in group_list' :label="group_obj.name" :value=group_obj.id />
							</el-select>
						</template>
						<template #append>
							<el-button @click='getGroups'>搜索</el-button>
						</template>
					</el-input>
				</div>
				<div class='add_group'>
					<el-button style="vertical-align: middle color: black;" @click="addGroup">
						<el-icon style="vertical-align: middle; padding-bottom: 1px; padding-right:1px">
							<Plus />
						</el-icon>添加分组
					</el-button>
				</div>
			</div>
		</div>
		<div class='project_context'>
			<el-dialog v-model="addGroupDialogVisible" :title="group_title" width="500px" >
			    <el-form :model="addGroupForm" label-position='top'>
			      <el-form-item label="分组名称" label-width="80px">
			        <el-input v-model="addGroupForm.name" autocomplete="off" placeholder="请输入分组名称"/>
				  </el-form-item>
				  <el-form-item label="排序值" label-width="80px">
					<el-input-number v-model="addGroupForm.sort" :precision="0" :step="1" style="width: 100%;" />
				  </el-form-item>
			    </el-form>
			    <template #footer>
			      <span class="dialog-footer">
			        <el-button @click="addGroupDialogVisible = false">取消</el-button>
			        <el-button v-if='is_add_group' type="primary" @click="createGroup">确认</el-button>
					<el-button v-if='!is_add_group' type="primary" @click="updateGroup">确认</el-button>
			      </span>
			    </template>
			</el-dialog>
			<el-dialog v-model="addNavigationDialogVisible" title="添加导航" width="600">
			    <el-form :model="saveNavigation" label-position='top'>
				  <el-form-item label="所属分组" label-width="120px">
				    <el-select v-model="saveNavigation.group" disabled>
						<el-option :label="saveNavigation.group_name" :value='saveNavigation.group'></el-option>
					</el-select>
				  </el-form-item>
			      <el-form-item label="导航名称" label-width="120px">
			        <el-input v-model="saveNavigation.name" autocomplete="off" placeholder="请输入导航名称"/>
			      </el-form-item>
				  <el-form-item label="背景颜色" label-width="120px">
				    <el-color-picker v-model="saveNavigation.color" />
				  </el-form-item>
				  <el-form-item label="图标地址" label-width="120px">
				    <el-input v-model="saveNavigation.icon_url" autocomplete="off" placeholder="请输入导航图标地址"/>
				  </el-form-item>
				  <el-form-item label="导航地址" label-width="120px">
				    <el-input v-model="saveNavigation.url" autocomplete="off" placeholder="请输入项目地址"/>
				  </el-form-item>
			    </el-form>
			    <template #footer>
			      <span class="dialog-footer">
			        <el-button @click="addNavigationDialogVisible = false">取消</el-button>
			        <el-button v-if='is_add_group' type="primary" @click="createNavigation">确认</el-button>
			        <el-button v-if='!is_add_group' type="primary" @click="updateNavigation">确认</el-button>
			      </span>
			    </template>
			</el-dialog>
			<div v-for='group_obj in group_list' :key="group_obj.id">
				<el-card style="margin-top: 20px;" class='box-card' v-if='group_obj.navigation_set.length !=0 || search.key == ""'>
				    <template #header>
				      <div class="card-header">
				        <span>{{ group_obj.name }}</span>
						<el-dropdown @command="handleCommand">
						    <el-link type="primary" >操作</el-link>
						    <template #dropdown>
						      <el-dropdown-menu>
								<el-dropdown-item :command="{type: 0, group_obj: group_obj}" >新增导航</el-dropdown-item>
						        <el-dropdown-item :command="{type: 1, group_obj: group_obj}" >编辑分组</el-dropdown-item>
						        <el-dropdown-item :command="{type: 2, group_obj: group_obj}" >删除分组</el-dropdown-item>
						      </el-dropdown-menu>
						    </template>
						  </el-dropdown>
				      </div>
				    </template>
					<div style="float: left; margin-left: 20px; margin-bottom: 20px;" v-for="navigation_obj in group_obj.navigation_set">
						<el-card :style="{'margin-bottom': '10px','background-color': navigation_obj.color,'border-radius':'25px', 'overflow': 'hidden','box-shadow':'0 2px 12px 0 rgba(0,0,0,0.1)'}" @click='jumpLink(navigation_obj.url)'>
							<el-avatar
							  @click='jumpLink(navigation_obj.url)'
							  :src="navigation_obj.icon_url" 
							  :size="40"
							></el-avatar>
						</el-card>
						<el-dropdown @command="handleCommandN">
							<el-link 
							  :underline="false" 
							  @click='jumpLink(navigation_obj.url)' 
							  type="primary" 
							  style="
							    text-align: center; 
							    width: 80px; 
							    display: inline-block; 
							    white-space: normal; 
							    word-wrap: break-word;
							    vertical-align: top;
							    line-height: 1.2;
							  "
							>
							  {{ navigation_obj.name }}
							</el-link>
						    <template #dropdown>
						      <el-dropdown-menu>
						        <el-dropdown-item :command="{type: 0, navigation_obj: navigation_obj}">编辑</el-dropdown-item>
						        <el-dropdown-item :command="{type: 1, navigation_obj: navigation_obj}">删除</el-dropdown-item>
						      </el-dropdown-menu>
						    </template>
						  </el-dropdown>
					</div>
				</el-card>
			</div>
		</div>
	</div>
</template>
<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import {mapState} from 'vuex'

export default {
	computed:{
		...mapState(['projectInfo'])
	},
	data() {
		return {
			addGroupDialogVisible: false,
			group_title: '添加分组',
			addNavigationDialogVisible: false,
			addGroupForm: {
				name: '',
				sort: 0,
			},
			search:{
				key: '',
				id: [],
				ids: '',
			},
			group_list: [],
			saveNavigation:{
				name: '',
				url: '',
				color: '#409eff',
				icon_url: '',
				group: '',
				group_name: '',
			},
			is_add_group: true,
		}
	},
	methods: {
		jumpLink(url){
			window.open(url, '_blank')
		},
		handleCommand(command){
			if (command.type === 0){
				this.saveNavigation.group = command.group_obj.id
				this.saveNavigation.group_name = command.group_obj.name
				this.addNavigationDialogVisible = true
			}else if(command.type === 1){
				this.group_title = '编辑分组'
				this.addGroupDialogVisible = true
				this.is_add_group = false
				this.addGroupForm = {...command.group_obj}
			}else{
				this.deleteGroup(command.group_obj)
			}
		},
		handleCommandN(command){
			if (command.type === 0){
				this.is_add_group = false
				this.addNavigationDialogVisible = true
				this.saveNavigation = {...command.navigation_obj}
			}else{
				this.deleteNavigation(command.navigation_obj.id)
			}
		},
		async searchProjects(){
			const searchParams = {
				[this.selectValue]: this.searchValue
			}
			const response = await this.$api.getProjects(searchParams)
			if (response.status === 200){
				this.projectForm = response.data
			}
			
		},
		async getGroups(){
			this.search.ids = this.search.id.join(',')
			const response = await this.$api.getGroups(this.search)
			if (response.status === 200){
				this.group_list = response.data.results
			}
			
		},
		changePlaceholder(value){
			const index = this.selectValues.findIndex(item=>{
				return value === item.option
			}) 
			this.placeholderValue = this.selectValues[index].placeholder
		},
		play_menu(){
			document.getElementById('menu').style='display:block;'
		},
		jumpProjectHome(item){
			this.$store.commit('saveProjectInfo', item)
			this.$store.commit('addTags', {path: '/project/index', name: '项目首页'})
			this.$router.push({name: 'index'})
		},
		addGroup(){
			this.addGroupDialogVisible = true
			this.group_title = '添加分组'
		},
		add_navigation(){
			this.addNavigationDialogVisible = true
		},
		editProject(item){
			this.editDialogVisible = true
			this.editProjectForm = {...item}
		},
		async createGroup(){
			this.addGroupDialogVisible = false
			const response = await this.$api.createGroup(this.addGroupForm)
			if (response.status === 201){
				this.getGroups()
				ElMessage({
				  type: 'success',
				  message: '保存成功',
				})
			}
		},
		async createNavigation(){
			const response = await this.$api.createNavigation(this.saveNavigation)
			if (response.status === 201){
				this.addNavigationDialogVisible = false
				ElMessage({
				  type: 'success',
				  message: '保存成功',
				})
				this.getGroups()
			}
		},
		async updateGroup(item){
			const response = await this.$api.updateGroup(this.addGroupForm.id, this.addGroupForm)
			if (response.status === 200){
				this.getGroups()
				ElMessage({
				  type: 'success',
				  message: '保存成功',
				})
			}
			this.addGroupDialogVisible = false
			this.is_add_group = true
		},
		
		async updateNavigation(item){
			const response = await this.$api.updateNavigation(this.saveNavigation.id, this.saveNavigation)
			if (response.status === 200){
				this.getGroups()
				ElMessage({
				  type: 'success',
				  message: '保存成功',
				})
			}
			this.addNavigationDialogVisible = false
			this.is_add_group = true
		},
		deleteNavigation(id){
			ElMessageBox.confirm(
			    '导航删除后不可恢复，确定删除该导航吗?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteNavigation(id)
				  if (response.status === 204){
					  this.getGroups()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		deleteGroup(group_obj){
			ElMessageBox.confirm(
			    '分组删除后不可恢复，确定删除该分组吗?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  if (group_obj.navigation_set.length === 0){
					  const response = await this.$api.deleteGroup(group_obj.id)
					  if (response.status === 204){
						  this.getGroups()
						  ElMessage({type: 'success', message: '删除成功'})
					  }
				  }else{
					  ElMessage({type: 'error', message: '该分组下存在导航，不能删除'})
				  }
			    }).catch(() => {})
		}
	},
	created() {
		this.getGroups()
	}
}
</script>

<style scoped>
	.card-header {
	  display: flex;
	  justify-content: space-between;
	  align-items: center;
	}
	.project_fixed_top{
		width: 100%;
		height: 70px;
		position: fixed;
		background-color: royalblue;
	}
	.context_top{
		width: 1200px;
		height: 70px;
		margin: 0 auto;
		background-color: royalblue;
	}
	.logo{
		float: left;
		height: 70px;
		padding-top: 11px;
		box-sizing: border-box;
		
	}
	.logo img {
		display: inline-block;
		width: 48px;
		height: 48px;
		vertical-align: middle;
	}
	.logo label{
		display: inline-block;
		color: white;
		font-size: 32px;
		vertical-align: middle;
	}
	.serach{
		float: left;
		margin-left: 80px;
		width: 500px;
		height: 70px;
		padding-top: 19px;
		box-sizing: border-box;
	}
	.serach .el-input{
		--el-input-focus-border-color: white;
    }
	.serach .el-select{
		--el-select-input-focus-border-color:white;
	}
	.serach .el-button>span:hover{
		color: cornflowerblue;
	}
	.add_group{
		float: left;
		padding-left: 330px;
		height: 70px;
		padding-top: 19px;
		box-sizing: border-box;
	}
	.icon{
		float: right;
		height: 70px;
		width: 90px;
		padding: 11px 0px;
		box-sizing: border-box;
	}
	.icon ul{
		list-style: none;
		width: 90px;
		background-color: white;
		padding-top: 10px;
		padding-left: 0;
		border-radius: 8px;
		z-index: 1000px;
		box-shadow: 0 8px 30px rgba(0,80,179,.12);
	}
	.icon li {
		width: 90px;
		padding-bottom: 10px;
		text-align: center;
		color: black;
	}
	.icon li:hover{
		color: royalblue;
	}
	#menu {
		display: none;
		width: 90px;
		height: 70px;
		position: relative;
		top: -20px;
		left: -20px;
	}
	.project_context{
		margin: 0 auto;
		width: 1200px;
		padding: 70px 0;
	}
	.project_context .navigation_card{
		float: left;
		width: 275px;
		margin: 20px 20px 0px 0;
		height: 130px;
/* 		background-color: royalblue; */
	}
	.project_context p {
		margin: 0 0 1px 0;
	}
	.project_context .editBtn{
		margin: 10px auto;
		width: 200px;
		background-color: red;
	}
	.project_context .left_btn{
		float: left;
	}
	.project_context .right_btn{
		float: right}
</style>