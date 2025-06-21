<template>
	<el-dialog v-model="apiExportVisible" title="导入接口文档" width="800">
	    <el-form :model="apiExportSet" label-position='top'>
			<el-form-item label="导入类型" label-width="70">
				<el-select v-model="apiExportSet.exportType" class="env" placeholder="请选择类型">
					<el-option label="open-api-json" value="open-api-json"/>
				</el-select>
			</el-form-item>
			<el-form-item label="所属服务">
				<el-select v-model="apiExportSet.service" placeholder="请选择" clearable :teleported='false'>
					<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
				</el-select>
			</el-form-item>
			<el-form-item label="所属模块">
				<el-cascader collapse-tags v-model='apiExportSet.module' :options="plant_module_list" :props="moduleProps" clearable  style="width: 100%;"/>
			</el-form-item>
			<el-form-item label="uri前缀" label-width="70">
				<el-input v-model="apiExportSet.uri" placeholder="请输入uri前缀"></el-input>
			</el-form-item>
			<v-ace-editor v-model:value='apiExportSet.value' lang='json' theme='chrome' style="height: 400px" :options='editOption'/>
	    </el-form>
		<template #footer>
			<span class="dialog-footer">
				<el-button @click="apiExportVisible = false; apiExportSet.uri = ''">取消</el-button>
				<el-button type="primary" @click="exportApi">确定</el-button>
			</span>
	    </template>
	</el-dialog>
	<div class="api">
	  <el-form :inline="true" :model="apiSearch" style="min-width: 1200px;" class='searchForm'>
		<el-form-item>
			<el-input v-model="apiSearch.name" placeholder="请输入接口名称" clearable >
				<template #prepend>接口名称</template>
			</el-input>
		</el-form-item>
		<el-form-item>
			<el-input v-model="apiSearch.url" placeholder="请输入接口地址" clearable >
				<template #prepend>接口地址</template>
			</el-input>
		</el-form-item>
		<el-form-item>
			<template #prefix><span>所属服务</span></template>
			<el-select v-model="apiSearch.service" placeholder="请选择所属服务" clearable :teleported='false'>
				
				<el-option v-for="service_obj in service_list.results" :label='service_obj.name' :value="service_obj.id" />
			</el-select>
		</el-form-item>
		<el-form-item label="所属平台" style="margin-right: 0px;">
		</el-form-item>
		<el-cascader :teleported='false' collapse-tags v-model='apiSearch.module_list' :options="plant_module_list" :props="props" clearable style="margin-bottom: 15px; margin-right: 32px;"/>
		<el-form-item label="请求方法" aria-disabled="true">
			<el-select v-model="apiSearch.method" clearable :teleported='false'>
				<el-option v-for="http_method in methods" :label='method' :value="http_method" />
			</el-select>
		</el-form-item>
	  </el-form>
	  <div style="padding-top: 10px; padding-left: 10px; padding-bottom: 10px; background-color: white;">
		<el-button type="primary" @click="reset">重置</el-button>
		<el-button type="primary" @click="search">查询</el-button>
	  	<el-button v-if='permission.has_add_permission' @click="addApi"  type='primary'>新增</el-button>
	  	<el-button v-if='permission.has_add_permission' @click="apiExportVisible = true"  type='primary'>导入</el-button>
	  </div>
	  <el-table :data="api_list.results" class='table' :show-overflow-tooltip='true' size='small' :header-row-style="headerRowStyle">
		<el-table-column label="序号" width="70" type="index"/>
		<el-table-column label="接口名称" prop="name" min-width="100" align="center"/>
		<el-table-column label="请求方法" prop="method" width="80" align="center"/>
		<el-table-column label="接口地址" prop="url" min-width="100" align="center"/>
		<el-table-column label="所属服务" prop="service_name" min-width="100" align="center"/>
		<el-table-column label="模块名称" prop="module_name" min-width="100" align="center"/>
		<el-table-column label="平台名称" prop="plant_name" min-width="100" align="center"/>
		<el-table-column label="创建人" prop="create_by_name"  width="100" align="center"/>
		<el-table-column label="更新人" prop="update_by_name"  width="100" align="center"/>
		<el-table-column label="创建时间" prop="create_time" sortable width="180" align="center"/>
		<el-table-column label="更新时间" prop="update_time" sortable width="180" align="center"/>
		<el-table-column align="center" :width='calcMinWidth' label="操作">
			<template #default="scope">
			  <el-tooltip content="查看接口文档">
				<el-button v-if="permission.has_read_permission" :icon="View" size="small" @click="editApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="编辑接口文档">
				 <el-button v-if="permission.has_edit_permission" :icon="EditPen" size="small" @click="editApi(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="删除接口文档">
				  <el-button v-if="permission.has_delete_permission" @click="deleteApi(scope.row.id)" size="small" :icon="Delete" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			  <el-tooltip content="选择接口">
				  <el-button v-if="isCanChoose === true" size="small" @click="chooseApiId(scope.row)" style="width: 36px; height: 24px;"></el-button>
			  </el-tooltip>
			</template>
		</el-table-column>
	  </el-table>
	  <div style="margin: 10px">
	  	<el-pagination
	  	  v-model:current-page="page_size_params.page"
	  	  v-model:page-size="page_size_params.size"
	  	  :page-sizes="[10, 20, 30, 50]"
	  	  :hide-on-single-page="false"
	  	  layout="total, sizes, prev, pager, next, jumper"
	  	  :total="api_list.count"
	  	  @size-change="handleSizeChange"
	  	  @current-change="handleCurrentChange"
	  	/>
	  </div>
	</div>
</template>

<script>
import {VAceEditor} from 'vue3-ace-editor';
import 'ace-builds/src-noconflict/snippets/json';
import 'ace-builds/src-noconflict/mode-json';
import 'ace-builds/src-noconflict/snippets/python';
import 'ace-builds/src-noconflict/mode-python';
import 'ace-builds/src-noconflict/theme-chrome';
import 'ace-builds/src-noconflict/theme-monokai';
import 'ace-builds/src-noconflict/ext-language_tools';
import ace from 'ace-builds';
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, UploadFilled} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseApiVisible: {
			get(){
				return this.chooseApiVisible
			},
			set(value){
				this.$emit('update:chooseApiVisible', value)
			}
		},
		editOption(){
			return {
				enablesBasicAutocompletion: true,
				enableSnippets: true,
				enableLiveAutocompletion: true,
				tabSize: 4,
				fontSize: 18,
				useworker: true,
				ShowPrintMargin: false,
				enableMultiselect: true,
				showFoldwidgets: true,
				fadeFoldwidgets: true,
				wrap:true,
			}
		},
		calcMinWidth() {
		  let visibleButtons = 0;
		  if (this.permission.has_read_permission) visibleButtons += 1;
		  if (this.permission.has_edit_permission) visibleButtons += 1;
		  if (this.permission.has_delete_permission) visibleButtons += 1;
		  return Math.max(10, visibleButtons * 55);
		}
	},
	emits: ['update:chooseApiVisible', 'setApiData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
		'apiId':{
			type: Infinity,
		}
	},
	data() {
		return {
			apiExportSet:{
				service: '',
				exportType: 'open-api-json',
				uri: '',
				value: '',
				module: ''
			},
			moduleProps:{
				emitPath: false,
				value: 'id',
				label: 'name',
			},
			apiExportVisible: false,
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
				'HEAD',
				'OPTIONS',
				'PATCH'
			],
			permission: {},
			apiSearch:{
				name: '',
				service: '',
				method: '',
				url: '',
				project: '',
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
			api_list: [],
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
			UploadFilled,
		}
	},
	components: {
		VAceEditor,
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getApis()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		handleSizeChange(){
			this.getApis()
		},
		exportApi(){
			this.apiExportVisible = false
			this.import_api()
		},
		search(){
			this.getApis()
		},
		reset(){
			for(let key in this.apiSearch){
				if(key === 'module_list'){
					this.apiSearch[key] = []
				}else{
					this.apiSearch[key] = ''
				}
			}
		},
		chooseApiId(apiData){
			this.$emit('update:chooseApiVisible', false)
			this.$emit('setApiData', apiData)
		},
		editApi(row_data){
			this.$router.push({path: '/interface/apiEdit', query: {id: row_data.id}})
		},
		addApi(){
			this.$router.push({name: 'apiCreate'})
		},
		async import_api(){
			this.apiExportSet.project = this.projectInfo.id
			const response = await this.$api.import_api(this.apiExportSet)
			if(response.status === 200){
				this.getApis()
				ElMessage({
				  type: 'success',
				  message: '导入成功',
				})
			}
		},
		async deleteApi(id){
			ElMessageBox.confirm(
			    '确定删除?',
			    '提示',
			    {
			      confirmButtonText: '确认',
			      cancelButtonText: '取消',
			      type: 'warning',
			    }
			  ).then(async() => {
				  const response = await this.$api.deleteApi(id)
				  if (response.status === 204){
					  this.getApis()
					  ElMessage({
					    type: 'success',
					    message: '删除成功',
					  })
				  }
				  
			    }).catch(() => {})
		},
		async getServices(){
			const response = await this.$api.getServices({project: this.projectInfo.id})
			if (response.status === 200){
				this.service_list = {...response.data}
			}
		},
		async getPlantModule(){
			const response = await this.$api.getAllPlantModule({project: this.projectInfo.id})
			if (response.status === 200){
				this.plant_module_list = response.data.results
			}
		},
		async getApis(){
			this.apiSearch.project = this.projectInfo.id
			const data = Object.assign(this.apiSearch, this.page_size_params)
			this.apiSearch.module = this.apiSearch.module_list.join(',')
			const response = await this.$api.getApis(data)
			if (response.status === 200){
				this.api_list = {...response.data}
			}
		},
	},
	created() {
		this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
			this.permission = {...res.result}
		})
		this.getPlantModule()
		this.getServices()
		this.getApis()
	}
}
</script>

<style scoped>
	.api{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.api .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.api .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.api .table{
		background-color: white;
		flex: 1;
	}
	/* .searchForm .el-input{
		width: 100%;
	}
	.searchForm .el-select{
		width: 300px;
	} */
	/* .form .el-select{
		width: 300px;
	} */
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	
</style>
