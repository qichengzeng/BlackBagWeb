<template>
	<el-dialog v-model="viewSeleniumVisiable" title='查看函数体'>
		<BodyEdit :bind_case_data='[]' v-model='script' lang='python' height="600px"></BodyEdit>
	</el-dialog>
	<div class="element" >
	  <el-card style='margin-bottom: 10px; '>
	  	<el-card style='margin: 10px;'>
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
	  	</el-card>
		<div style='max-height: 650px; overflow-y: auto'>
			<el-card v-for='obj in selenium_results.results' style='height: 60px; margin: 10px;'>
				<el-tag  color="#2ECC71"  effect='dark' style='margin: 20px;' size="larger">Selenium</el-tag>
				<el-tag  color="#2ECC71"  effect='dark'  size="larger">{{ obj.name }}</el-tag>
				<span style='margin-left: 20px;'>{{ obj.desc[0] }}</span>
				<el-button type='primary' v-if="isCanChoose === true" :icon="Pointer" @click="chooseSelenium(obj)" style="margin: 15px; width: 100px; float: right;">选择</el-button>
				<el-button type='success'  :icon="View"  @click="viewSelenium(obj)" style=" margin: 15px; width: 110px; float: right;">查看函数体</el-button>
			</el-card>
		</div>
			<div style="margin: 10px; float: right; padding-top: 10px;">
				<el-pagination
				  :teleported='false'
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
	  </el-card>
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
	/* .element{
		width: 100%;
		display: flex;
		flex-direction: column;
		overflow: hidden;
	} */
	.element .searchForm{
		/* width: 100%;
		flex: 1; */
		background-color: white;
		padding: 15px 15px 0 15px;
		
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
	.el-tag{
		border: none
	}
	.el-button{
		width: 70px;
	}
	.el-icon{
		margin-left: 10px;
	}
	::v-deep .el-card__body{
			padding: 0px;
	}
</style>
