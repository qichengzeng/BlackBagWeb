<template>
	<div class="case">
	  <el-form :inline="true" :model="caseSearch" label-width="70px" style="min-width: 1200px;" class='searchForm'>
		<el-form-item label="用例名称">
			<el-input v-model="caseSearch.name" placeholder="请输入" clearable/>
		</el-form-item>
		<el-form-item label="用例类型">
			<el-select v-model="caseSearch.type" placeholder="请选择用例类型" clearable>
				<el-option v-for="case_type in caseType" :label='case_type.label' :value="case_type.value" />
			</el-select>
		</el-form-item>
		<el-form-item label="用例标签">
			<el-select v-model="caseSearch.tag" placeholder="请选择用例标签" clearable>
				<el-option v-for="tag in tag_list" :label='tag.name' :value="tag.id" />
			</el-select>
		</el-form-item>
		<el-form-item label="所属模块" style="margin-right: 0px;">
		</el-form-item>
		<el-cascader collapse-tags v-model='caseSearch.module_list' :options="plant_module_list" :props="props" clearable style="margin-bottom: 15px; margin-right: 32px;"/>
		<el-form-item>
			<el-button type="primary" @click="reset">重置</el-button>
			<el-button type="primary" @click="search">搜索</el-button>
		</el-form-item>
	  </el-form>
	  <el-table :data="case_list.results" class='table'>
		<el-table-column label="序号" width="70" type="index"/>
		<el-table-column label="用例名称" prop="name" min-width="100"/>
		<el-table-column label="用例类型" prop="type_name" min-width="100"/>
		<el-table-column label="用例标签" prop="tag_name" min-width="100" :formatter="formatter_tag"/>
		<el-table-column label="平台名称" prop="plant_name" min-width="100"/>
		<el-table-column label="模块名称" prop="module_name" min-width="100"/>
		<el-table-column label="创建人" prop="create_by_name"  min-width="70"/>
		<el-table-column label="更新人" prop="update_by_name"  min-width="70"/>
		<el-table-column label="创建时间" prop="create_time" sortable min-width="150"/>
		<el-table-column label="更新时间" prop="update_time" sortable min-width="150"/>
		<el-table-column align="center" min-width="270">
			<template #header>
				<el-button v-if='permission.has_add_permission' type='primary' @click="addCase">新增</el-button>
			</template>
			<template #default="scope">
			  <el-button v-if="permission.has_edit_permission" :icon="Edit" size="small" type='primary' @click="editCase(scope.row)">编辑</el-button>
			  <el-button size='small' type="primary" @click="copy(scope.row)">复制</el-button>
			  <el-button v-if="permission.has_delete_permission"
				@click="deleteCase(scope.row.id)"
				size="small"
				type="danger"
			  :icon="Delete"
				>删除</el-button
			  >
			</template>
		</el-table-column>
	  </el-table>
	  <div style="margin: 10px">
	  	<el-pagination
	  	  v-model:current-page="page_size_params.page"
	  	  v-model:page-size="page_size_params.size"
	  	  :page-sizes="[10, 20, 30, 50]"
	  	  :small="small"
	  	  :disabled="disabled"
	  	  :background="background"
	  	  :hide-on-single-page="false"
	  	  layout="total, sizes, prev, pager, next, jumper"
	  	  :total="case_list.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
	  </div>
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
			tag_list: '',
			props: {
				multiple: true,
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			methods: [
				'GET',
				'POST',
				'PUT',
				'DELETE',
			],
			permission: {},
			caseSearch:{
				name: '',
				service: '',
				method: '',
				url: '',
				project: '',
				tag_list: [],
				tag: '',
				module_list: []
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增模块',
			isAdd: true,
			editDialogVisible: false,
			case_list: [],
			service_list: [],
			ViewVisible: false,
			plant_module_list: [],
			moduleSave:{
				project: '',
				name: '',
				plant: '',
				module: '',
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
		handleCurrentChange(){
			this.getCases()
		},
		handleSizeChange(){
			this.getCases()
		},
		search(){
			this.getCases()
		},
		copy(row_data){
			this.$router.push({path: '/test/caseCopy', query: {id: row_data.id}})
		},
		formatter_tag(row, column, cellValue, index){
			if (row.tag_name.length !=0){
				var tags = []
				for (var i = 0; i < row.tag_name.length; i++) {  
				  tags[i] = row.tag_name[i].name
				}
				return tags.join('/')
			}else{
				return '-'
			}
			
		},
		reset(){
			for(let key in this.caseSearch){
				if(key === 'module_list'){
					this.caseSearch[key] = []
				}else{
					this.caseSearch[key] = ''
				}
			}
		},
		editCase(row_data){
			this.$router.push({path: '/test/caseEdit', query: {id: row_data.id}})
		},
		addCase(){
			this.$router.push({name: 'caseCreate'})
		},
		async deleteCase(id){
			const response = await this.$api.deleteCase(id)
			if (response.status === 204){
				this.getCases()
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getCases(){
			this.caseSearch.project = this.projectInfo.id
			const data = Object.assign(this.caseSearch, this.page_size_params)
			this.caseSearch.module = this.caseSearch.module_list.join(',')
			const response = await this.$api.getCases(data)
			if (response.status === 200){
				this.case_list = {...response.data}
			}
		},
		async getTags(){
			const response = await this.$api.getTags({project: this.projectInfo.id})
			if (response.status === 200){
				this.tag_list = response.data.results
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getCases()
		this.getTags()
	}
}
</script>

<style scoped>
	.case{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.case .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.case .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.case .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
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
