<template>
	<el-dialog :v-model="funcVisible" title="动态数据设置" width="1100" append-to-body='append_to_body' :show-close='show_close' >
		<el-row style='background-color: white;'>
		   <el-col :span="14">
			   <el-table :data="func_params" empty-text="选择函数自动带出参数" :span-method="spanMethod">
			   	<el-table-column label="参数名" prop="type" align="center" min-width="150px">
			   		<template #default="scope">
			   			<el-input style="width: 100%; box-sizing: border-box;" v-model="scope.row.params_name" disabled></el-input>
			   		</template>
			   	</el-table-column>
			   	<el-table-column label="参数类型" prop="type" align="center" width="150px">
			   		<template #default="scope">
			   			<el-select v-model="scope.row.type" style="width: 100%;" disabled>
			   				<template  v-for="value in type_list">
			   					<el-option  v-if="(step_type === StepType.Selenium && scope.$index ===0  && value === 'Obj')|| (step_type === StepType.Selenium &&scope.$index !=0)" :label="value" :value="value" ></el-option>
			   					<el-option  v-if="(step_type != StepType.Selenium && value != 'Obj')" :label="value" :value="value" ></el-option>
			   				</template>
			   			</el-select>
			   		</template>
			   	</el-table-column>
			   	<el-table-column label="参数值" prop="exp" align="center" min-width="200px">
			   		<template #default="scope">
						<el-input v-if="scope.row.type ==='Str'" style="width: 100%; box-sizing: border-box;" v-model="scope.row.value" :disabled="readOnly" placeholder="请输入预期值"></el-input>
						<el-input-number v-if="scope.row.type ==='Int'" v-model="scope.row.value" :step="1"   style="width: 100%;"/>
						<el-input-number v-if="scope.row.type ==='Float'" v-model="scope.row.value" :precision="5" :step="1"   style="width: 100%;"/>
						<el-checkbox v-if="scope.row.type ==='Bool'" v-model="scope.row.value" label="勾选代表True" size="large"/>
			   		</template>
			   	</el-table-column>
			   </el-table>
		   </el-col>
		   <el-col :span='1'></el-col>
		   <el-col :span='9' style='margin-top: 10px;'>
				<el-row>
					<el-col :span='18'>
						<el-cascader @change="actionChange()" collapse-tags v-model='this.func_values' :options="func_list" :props="editProps" filterable placeholder="请选择函数类型" style="width: 300px;"/>
					</el-col>
					<el-col :span='6'>
						<el-button  type='primary' @click="singleRunFunction()" style='margin-left: 20px;'>运行</el-button>
					</el-col>
				</el-row>
				<el-row style='background-color: white;'>
					<el-col :span='24'>
						<el-input
							class="no-border"
							v-model="func_desc_or_result"
							type="textarea"
							:rows="10"
							readonly='true'
						  />
					</el-col>
				</el-row>
		   </el-col>
		</el-row>
	    <template #footer>
	      <div class="dialog-footer">
			  <el-button @click="funcVisible = false">取消</el-button>
	        <el-button type="primary" @click="insertStaticResult">插入静态处理结果</el-button>
			  <el-button type="primary" @click="insertDynamicResult">插入动态处理结果</el-button>
	      </div>
	    </template>
	</el-dialog>
</template>

<script>
import { ElMessage, ElMessageBox } from 'element-plus'
import { View, Delete, Edit, Plus, EditPen, CopyDocument, Top, Bottom, Loading, VideoPause} from '@element-plus/icons-vue'
import {mapState, mapActions, mapGetters} from 'vuex'

export default{
	computed:{
		...mapState(['projectInfo']),
	},
	props: {
		'funcVisible': {
			type: Boolean,
			default: false
		},
	},
	setup() {
		return {
			Edit,
			Delete,
			Plus,
			View,
			Loading,
			EditPen,
			CopyDocument,
			Top,
			Bottom,
		}
	},
	// props: ['keyData', 'step_type', 'function_name'],
	data() {
		return {
			StepType:{
				PlatformSystemFunction: -1,   
				UserCustomizeFunction: 1,     
				Request: 1,                  
				Selenium: 2,                  
				ComStep:3,                 
				UserCustomizeScript: 4
			},
			editProps:{
			 	emitPath: true,
			 	value: 'id',
			 	label: 'name',
			},
			func_list: [],
			func_values: [],
			func_desc_or_result: [],
			func_params: [],
			func_run_result: '',
			type_list: ['Str', 'Int', 'Float', "Dict", "List", 'Bool'],
		}
	},
	methods: {
		insertStaticResult(){
			this.funcVisible = false
			this.edit_row = {}
		},
		insertDynamicResult(){
			this.funcVisible = false
			this.edit_row = {}
		},
		actionChange(){
			const step_type = this.func_values[0]
			const function_name = this.func_values[this.func_values.length - 1]
			if (step_type === this.StepType.PlatformSystemFunction){
				this.getSystemFunctionDoc(function_name)
			}
		},
		async getSystemFunctionDoc(step_key){
			const response = await this.$api.getSystemFunctionDoc({step_key: step_key, docs_type: true})
			if (response.status === 200){
				this.func_desc_or_result = response.data.result.doc
				this.func_params = response.data.result.params
			}
		},
		async singleRunFunction(){
			const function_name = this.func_values[this.func_values.length - 1]
			const response = await this.$api.singleRunFunction({function_name: function_name, params: this.func_params})
			if (response.status === 200){
				this.func_desc_or_result = response.data.result.result
			}
		},
		async getfuncs(){
			const response = await this.$api.getFuncs({project: this.projectInfo.id})
			if (response.status === 200){
				this.func_list = response.data.results
			}
		},
	},
	created() {
		this.getfuncs()
	}
}

</script>

<style scoped>
	:deep(.el-textarea__inner){
	  border: none;
	  box-shadow: none;
	}

</style>