<template>
	<div class="common-layout">
	    <el-container>
	      <el-aside width="300px" style="margin-top: 20px; margin-left: 10px; height: 800px; background-color: white;">
			   <vxe-tree
			         ref="treeRef"
					 :show-line="true"
					 trigger="node"
					 :node-config="{isHover: true, isCurrent: true}"
			         transform
			         title-field="name"
			         key-field="id"
			         parent-field="parent_id"
			         :data="moduleTree">
					 <template #title="{ node }">
						 <vxe-icon v-if='node.hasOwnProperty("params")' status="primary" name="dot"></vxe-icon>
						 <vxe-icon v-else status="primary" name="folder"></vxe-icon>
						 <span>{{ node.name }}</span>
					 </template>
					 <template #extra="{ node }">
					    <vxe-button v-if='node.hasOwnProperty("params")' mode="text" status="success" @click='toFactoryCase(node.id, true)'>查看</vxe-button>
					 </template>
			    </vxe-tree>
		  </el-aside>
	      <el-main>
			  <div class="module">
			    <el-form :inline="true" :model="caseSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
			  	<el-form-item label="用例名称">
			  		<el-input v-model="caseSearch.name" placeholder="请输入用例名称" clearable/>
			  	</el-form-item>
			  	<el-form-item label="用例类型">
			  		<el-select v-model="caseSearch.type" placeholder="请选择用例类型" clearable>
			  			<el-option v-for="case_type in caseType" :label='case_type.label' :value="case_type.value" />
			  		</el-select>
			  	</el-form-item>
			  	<el-form-item>
			  		<el-button type="primary" @click="reset">重置</el-button>
			  		<el-button type="primary" @click="search">搜索</el-button>
			  	</el-form-item>
			    </el-form>
			    <el-table :data="case_list.results" class='table'>
			  	<el-table-column label="序号" width="70" type="index" align="center"/>
			  	<el-table-column label="用例名称" prop="name" min-width="100" align="center">
					<template #default='scope'>
						<el-tooltip effect="dark" :content="scope.row.name" placement="top-start">
							<el-link v-if='scope.row.name.length <= 10' type="primary" @click="toFactoryCase(scope.row.id, false)">{{ scope.row.name }}</el-link>
							<el-link else type="primary" @click="toFactoryCase(scope.row.id, false)">{{ scope.row.name.slice(0, 10) }}...</el-link>
						</el-tooltip>
					</template>
				</el-table-column>
			  	<el-table-column label="用例类型" prop="type_name" min-width="100" align="center"/>
				<el-table-column label="执行次数" prop="run_times" width="80" align="center"/>
			  	<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
			  	<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
			  	<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
			  	<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
			  	<!-- <el-table-column align="center" width="100">
			  		<template #default="scope">
			  		  <el-button v-if="permission.has_edit_permission" size="small" type='primary' @click="toFactoryCase(scope.row.id, false)">查看</el-button>
			  		</template>
			  	</el-table-column> -->
			    </el-table>
			    <div style="margin: 10px">
			    	<el-pagination
			    	  v-model:current-page="page_size_params.page"
			    	  v-model:page-size="page_size_params.size"
			    	  :page-sizes="[10, 20, 30, 50]"
			    	  :hide-on-single-page="false"
			    	  layout="total, sizes, prev, pager, next, jumper"
			    	  :total="case_list.count"
			    	  @size-change="handleSizeChange"
			    	  @current-change="handleCurrentChange"
			    	/>
			    </div>
			  </div>
		  </el-main>
	    </el-container>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
	},
	data() {
		return {
			moduleTree: [],
			permission: {},
			caseSearch:{
				name: '',
				project: '',
				type: '',
				is_data_factory: true,
			},
			caseType:[
				{
					value: 1,
					label: 'API',
				},
				{
					value: 2,
					label: 'WEB UI',
				},
				{
					value: 3,
					label: 'ANDROID UI',
				},
				{
					value: 4,
					label: 'IOS UI',
				},
			],
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			case_list: [],
			plant_list: [],
			ViewVisible: false,
			currentNode: {},
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				parent: 0,
			},
			role_names: [],
		}
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		expandAllEvent () {
		      const $tree = this.$refs.treeRef
		      if ($tree) {
		         $tree.setAllExpandNode(true)
		      }
		},
		toFactoryCase(id, need_split){
			if (need_split){
				const case_id = id.split('_')[1]
				this.$router.push({path: '/factory/list/FactoryCaseEdit', query: {id: case_id}})
			}else{
				this.$router.push({path: '/factory/list/FactoryCaseEdit', query: {id: id}})
			}
		},
		handleCurrentChange(){
			this.getCases()
		},
		handleSizeChange(){
			this.getCases()
		},
		search(){
			this.getCases()
		},
		reset(){
			for(let key in this.caseSearch){
				this.caseSearch[key] = ''
			}
		},
		async getPlantModuleCase(){
			const response = await this.$api.getAllPlantModuleCase({project: this.projectInfo.id})
			if (response.status === 200){
				this.moduleTree = response.data.results
				this.expandAllEvent()
			}
		},
		async getCases(){
			this.caseSearch.project = this.projectInfo.id
			this.caseSearch.is_data_factory = true
			const data = Object.assign(this.caseSearch, this.page_size_params)
			const response = await this.$api.getCases(data)
			if (response.status === 200){
				this.case_list = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getCases()
		this.getPlantModuleCase()
	}
}
</script>

<style scoped>
	.module{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.module .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.module .el-form--inline .el-form-item{
		margin-bottom: 10px;
	}
	.module .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
	}
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
	}
	.form .el-select{
		width: 300px;
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	
</style>
