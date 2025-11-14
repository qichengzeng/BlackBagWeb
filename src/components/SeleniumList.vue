<template>
	<el-dialog v-model="viewSeleniumVisiable" title='查看函数体'>
		<BodyEdit :bind_case_data='[]' v-model='script' lang='python' height="600px"></BodyEdit>
	</el-dialog>
	<div class="element">
	  <el-form  :model="elementSearch" label-width="90px"  class='searchForm'>
		  <el-row :gutter='20'>
		  	<el-col :span='6'>
		  		<el-form-item label="关键字名称">
		  			<el-input v-model="seleniumSearch.name" placeholder="请输入关键字名称" />
		  		</el-form-item>
		  	</el-col>
		  	<div style="margin-left: auto; margin-right: 20px; margin-bottom: 20px;">
		  		<el-button @click="reset">重置</el-button>
		  		<el-button type="primary" @click="search">查询</el-button>
		  	</div>
		  </el-row>
		
	  </el-form>
	   <div style="background-color: white; padding-bottom: 10px;">
		   <el-table :max-height='550' :data="selenium_results.results" class='table'  :show-overflow-tooltip='true' :header-row-style="headerRowStyle">
		   		<el-table-column label="序号" width="70" type="index" align='center'/>
		   		<el-table-column label="关键字名称" prop="name" width="200" align='center'/>
		   		<el-table-column label="关键字描述" prop="desc" width="400" align='center'>
		   			<template #default='scope'>
		   				<el-text>{{ scope.row.desc[0] }}</el-text>
		   			</template>
		   		</el-table-column>
		   		<el-table-column label="关键字参数" prop="desc" min-width="400" align='center'>
		   		</el-table-column>
		   		<el-table-column align="center" width="100" label="操作">
		   			<template #default="scope">
		   			  <el-tooltip content="查看">
		   			  	<el-button v-if="permission.has_read_permission" :icon="View" size="small" @click="viewSelenium(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			  <el-tooltip content="选择" append-to=".table">
		   			  	<el-button v-if="isCanChoose === true" :icon="Pointer" size="small" @click="chooseSelenium(scope.row)" style="width: 36px; height: 24px;"></el-button>
		   			  </el-tooltip>
		   			</template>
		   		</el-table-column>
		   </el-table>
		   <div style="margin: 10px; float: right; padding-top: 10px;">
		   	<el-pagination
		   	  v-model:current-page="page_size_params.page"
		   	  v-model:page-size="page_size_params.size"
		   	  :page-sizes="[10, 20, 30, 50]"
		   	  :hide-on-single-page="false"
		   	  layout="total, sizes, prev, pager, next, jumper"
		   	  :total="selenium_results.count"
		   	  @size-change="handleSizeChange"
		   	  @current-change="handleCurrentChange"
		   	/>
		   </div>
	   </div>
	  
	</div>
</template>

<script>
import {mapState, mapActions, mapGetters} from 'vuex'
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Pointer, Plus, EditPen} from '@element-plus/icons-vue'
import BodyEdit from './BodyEdit.vue'

export default{
	computed:{
		...mapState(['pathPermission', 'projectInfo']),
		chooseSeleniumVisible: {
			get(){
				return this.chooseSeleniumVisible
			},
			set(value){
				this.$emit('update:chooseSeleniumVisible', value)
			}
		},
	},
	emits: ['update:chooseSeleniumVisible', 'setSeleniumData'],
	props: {
		'isCanChoose': {
			type: Boolean,
			default: false,
		},
	},
	components:{
		BodyEdit
	},
	data() {
		return {
			viewSeleniumVisiable: false,
			script: '',
			selenium_results: [],
			permission: {},
			seleniumSearch:{
				name: '',
				find_equal: false
			},
			page_size_params: {
				page: 1,
				size: 10,
			},
			count: 1,
		}
	},
	setup() {
		return {
			Pointer,
			Delete,
			Plus,
			View,
			EditPen,
		}
	},
	methods:{
		...mapActions(['getRolePermission']),
		chooseSelenium(seleniumData){
			this.$emit('update:chooseSeleniumVisible', false)
			this.$emit('setSeleniumData', seleniumData)
		},
		headerRowStyle() {
		    return {
		      'font-weight': 'bold',
		      'color': '#606266',
		      'background-color': '#f5f7fa' // 可选背景色
		    }
		},
		viewSelenium(row){
			this.viewSeleniumVisiable =true
			this.script = row.script
		},
		handleCurrentChange(){
			this.getSeleniumKey()
		},
		handleSizeChange(){
			this.getSeleniumKey()
		},
		reset(){
			this.seleniumSearch.name = ''
		},
		search(){
			this.getSeleniumKey()
		},
		async getSeleniumKey(){
			const response = await this.$api.getSeleniumKey(Object.assign(this.seleniumSearch, this.page_size_params))
			if (response.status === 200){
				this.selenium_results = {...response.data}
			}
		},
	},
	created() {
		if(!this.isCanChoose){
			this.getRolePermission(this.pathPermission[this.$route.path]).then(res =>{
				this.permission = {...res.result}
			})
		}
		
		this.getSeleniumKey()
		
	}
}
</script>

<style scoped>
	.element{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	}
	.element .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		margin-bottom: 10px;
	}
	.element .el-form--inline .el-form-item{
		margin-bottom: 15px;
	}
	.element .table{
		 background-color: white;
		/* width: calc(100vw - 260px); */
		flex: 1;
		margin-top: 50px;
		margin-right: 20px;
		margin-left: 20px;
	}
	/* .searchForm .el-input{
		width: 150px;
	}
	.searchForm .el-select{
		width: 150px;
	} */
	.dialog .el-input{
		width: 300px;
	}
	.dialog .el-select{
		width: 300px;
	}
	/deep/ .dialog .el-input__wrapper{
		width: 270px;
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
	}
	 */
</style>
