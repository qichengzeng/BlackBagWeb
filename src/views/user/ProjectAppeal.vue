<template>
	<div class="appeal_list">
	  <el-card style='margin:5px'>
		  <el-form  :model="appealSearch" label-width="80px" class='searchForm'>
			  <el-row :gutter='20'>
				<el-col :span='6'>
					<el-form-item label="项目名称">
						<el-input v-model="appealSearch.project_name" placeholder="请输入项目名称" clearable/>
					</el-form-item>
				</el-col>
				<el-col :span='6'>
					<el-form-item label="申请人">
						<el-input v-model="appealSearch.user_name" placeholder="请输入申请人" clearable/>
					</el-form-item>
				</el-col>
				<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
					<el-button @click="reset">重置</el-button>
					<el-button type="primary" @click="search">查询</el-button>
				</div>
			  </el-row>
		  </el-form>
	  </el-card>
	  <el-card style='margin:5px'>
		  <el-table :data="appeal_list.results" class='table'  :header-row-style="headerRowStyle" :show-overflow-tooltip='true'>
		  		<el-table-column label="序号" width="70" type="index" align="center"/>
		  		<el-table-column label="项目名称" min-width="150" align="center">
		  			<template #default="scope">
		  				<span style="margin-right: 10px;">{{ scope.row.project_name }}</span>
		  			</template>
		  		</el-table-column>
		  		<el-table-column label="项目创建人" min-width="150" prop="project_create_by" align="center"></el-table-column>
		  		<el-table-column label="申请人" prop="create_by_name" min-width="200" align="center"></el-table-column>
		  		<el-table-column label="状态" prop="status" min-width="200" align="center">
		  			<template #default="scope">
		  			    <el-tag v-if="scope.row.status"  effect="dark" round size="small">已同意</el-tag>
		  				<el-tag v-if="!scope.row.status"  effect="dark" round size="small" type="success">待审批</el-tag>
		  			</template>
		  		</el-table-column>
		  		<el-table-column label="创建时间" prop="create_time" sortable min-width="150" align="center"/>
		  		<el-table-column label="更新时间" prop="update_time" sortable min-width="150" align="center"/>
		  		<el-table-column align="center" width="70" label="操作" >
		  			<template #default="scope" >
		  			  <el-tooltip content="同意" v-if='scope.row.status === false'>
		  				  <el-button  style="width: 36px; height: 24px;" :icon='Message'  @click="approved(scope.row)"></el-button>
		  			  </el-tooltip>
		  			  <span v-else>-</span>
		  			</template>
		  		</el-table-column>
		  </el-table>
		  <div style="margin: 10px; display: flex; justify-content: flex-end">
		  	<el-pagination
		  	  v-model:current-page="page_size_params.page"
		  	  v-model:page-size="page_size_params.size"
		  	  :page-sizes="[10, 20, 30, 50]"
		  	  :small="small"
		  	  :disabled="disabled"
		  	  :background="background"
		  	  :hide-on-single-page="false"
		  	  layout="total, sizes, prev, pager, next, jumper"
		  	  :total="appeal_list.count"
		  	  @size-change="handleSizeChange"
		  	  @current-change="handleCurrentChange"
		  	/>
		  </div>
	  </el-card>
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Message, Plus, EditPen, Pointer} from '@element-plus/icons-vue'

export default{
	computed:{
		...mapState(['user_id', 'projectInfo',  'user_name']),
	},
	data() {
		return {
			appealSearch:{
				project_name: '',
				user_name: '',
				project_create_by_id: ''
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
			title: '新增用户',
			isAdd: true,
			editDialogVisible: false,
			appeal_list: [],
			ViewVisible: false,
			AppealSave:{
				id: '',
				status: '',
				project: '',
				user: '',
			},
			user_list: [],
		}
	},
	setup() {
		return {
			Message,
			Delete,
			Plus,
			View,
			EditPen,
			Pointer,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		handleCurrentChange(){
			this.getProjectAppeals()
		},
		handleSizeChange(){
			this.getProjectAppeals()
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		search(){
			this.getProjectAppeals()
		},
		reset(){
			for(let key in this.appealSearch){
				this.appealSearch[key] = ''
			}
		},
		approved(row_data){
			this.AppealSave.project = row_data.project
			this.AppealSave.user = row_data.user
			this.AppealSave.status = true
			this.updaterojectAppeal(row_data.id,  this.AppealSave)
		},
		async getProjectAppeals(){
			this.appealSearch.project_create_by_id = this.user_id
			const response = await this.$api.getProjectAppeals(Object.assign(this.appealSearch, this.page_size_params))
			if (response.status === 200){
				this.appeal_list = {...response.data}
			}
		},
		async updaterojectAppeal(id, params){
			const response = await this.$api.updateProjectAppeal(id, params)
			if (response.status === 200){
				this.getProjectAppeals()
			}
		},
	},
	created() {
		this.getProjectAppeals()
	}
}
</script>

<style scoped>
	.appeal_list{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.appeal_list .searchForm{
		width: 100%;
		flex: 1;
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 5px;
	}
	.appeal_list .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.appeal_list .table{
		background-color: white;
		flex: 1;
	}
	.searchForm .el-input{
		width: 300px;
	}
	.searchForm .el-select{
		width: 300px;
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
	/* ::v-deep .searchForm .el-form-item__label{
		width: 100px;
		border-top: 1px solid #dcdfe6;
		border-left: 1px solid #dcdfe6;
		border-bottom: 1px solid #dcdfe6;
		border-radius: 3px;
		align-items: center;
		background-color: var(--el-fill-color-light);
		color: var(--el-color-info);
		display: inline-flex;
		justify-content: center;
		min-height: 100%;
		padding: 0 20px;
		position: relative;
		white-space: nowrap;
	} */
	
</style>
